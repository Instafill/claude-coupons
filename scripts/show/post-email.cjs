// Emails the list about a blog post: a short personal note that points to the post, never the
// post's copy. Same audience as a giveaway invite (everyone on the Claude list who hasn't
// stopped the emails), one message each with its own one-click unsubscribe, from
// hello@claudecoupons.com. Who got it is kept in `mailings`, so a re-run never sends twice.
// Run from the repo root:
//   node --env-file=.env.local --require ./dns-fix.cjs scripts/show/post-email.cjs preview <email> [email...]
//   node ... scripts/show/post-email.cjs send
// Logs counts only, never an address.
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const SLUG = "is-claudecoupons-legit";
const POST = `https://claudecoupons.com/blog/${SLUG}?utm_source=email&utm_medium=newsletter&utm_campaign=${SLUG}`;
const IMG = "https://claudecoupons.com/blog/giveaway-stats/og-giveaway-stats.jpg";

function content(stopUrl) {
  const subject = "Someone said we're fake. Fair question.";
  const pre = "I went through the records of all nine giveaways. Here's what they show.";
  const paras = [
    "Hi,",
    "At the end of Sunday's giveaway, someone in the chat wrote \"guys i think the website is fake\", and then that the winners are bots.",
    "I get it. You sit in a room with sixty strangers, a name you've never heard of wins, and you leave with nothing. So instead of saying \"trust us\", I went through the records of all nine giveaways. Three things you might find useful:",
  ];
  const points = [
    ["The winners are people from this list.", "Some won the same week they joined, others after 72 days of waiting. 20 of the 28 have written in a room's chat."],
    ["Your odds are better than they feel.", "If you're in the room when the draw starts, they've been between 1 in 5 and 1 in 20. Only about 3 in 100 invited people come, so showing up is most of the game."],
    ["Stay until the room closes.", "Four spots so far went to someone else because the winner missed their minute or left."],
  ];
  const after = [
    "I wrote it all up, with the charts, the room logs and a recording:",
  ];
  const ps = "P.S. Every spot is a Claude guest pass someone shared. If you have a spare one, run /passes in Claude Code and share it with us: one link is three more winners.";
  const text = [...paras, ...points.map(([a, b]) => `- ${a} ${b}`), ...after, POST, "Oleksandr\nClaude Coupons", ps, `Stop these emails: ${stopUrl}`].join("\n\n");
  const p = (t) => `<p style="margin:0 0 16px;">${t.replace(/"([^"]+)"/g, "&ldquo;$1&rdquo;").replace(/'/g, "&rsquo;")}</p>`;
  const html = `
<div style="font-family: Georgia, 'Times New Roman', serif; max-width: 560px; margin: 0 auto; color: #1f1e1d; font-size: 17px; line-height: 1.6;">
  <span style="display:none;max-height:0;overflow:hidden;">${pre}</span>
  ${paras.map(p).join("\n  ")}
  <ul style="margin:0 0 16px; padding-left: 20px;">
    ${points.map(([a, b]) => `<li style="margin-bottom:10px;"><strong>${a}</strong> ${b.replace(/'/g, "&rsquo;")}</li>`).join("\n    ")}
  </ul>
  ${after.map(p).join("")}
  <a href="${POST}" style="display:block; margin: 0 0 8px;"><img src="${IMG}" width="560" alt="Sunday's giveaway room after the draw: all 3 spots claimed, 60 people from 30 countries" style="display:block; width:100%; max-width:560px; height:auto; border:1px solid #e6e1d8; border-radius:8px;"></a>
  <p style="margin: 16px 0 24px; font-family: system-ui, sans-serif;"><a href="${POST}" style="display:inline-block; background:#c9642f; color:#fff; padding:12px 22px; border-radius:8px; text-decoration:none; font-weight:600; font-size:16px;">Read what the data says</a></p>
  ${p("Oleksandr<br>Claude Coupons")}
  <p style="margin:0 0 24px; color:#6e6a63; font-size:15px;">${ps}</p>
  <p style="font-family: system-ui, sans-serif; color:#6e6a63; font-size:13px;"><a href="${stopUrl}" style="color:#6e6a63;">Stop these emails</a> &mdash; one click, no questions.</p>
</div>`;
  return { subject, text, html };
}

(async () => {
  const { createJiti } = require(`${ROOT}/node_modules/jiti`);
  const jiti = createJiti(__filename, { alias: { "@": `${ROOT}/src` } });
  const { dbConnect } = await jiti.import(`${ROOT}/src/lib/mongodb.ts`);
  const { stopUrl } = await jiti.import(`${ROOT}/src/lib/watchers.ts`);
  const mongoose = require(`${ROOT}/node_modules/mongoose`);
  const sgMail = require(`${ROOT}/node_modules/@sendgrid/mail`);
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  await dbConnect();
  const db = mongoose.connection.db;
  const [step, ...rest] = process.argv.slice(2);

  let emails;
  if (step === "preview") emails = rest.map((e) => e.toLowerCase());
  else if (step === "send") {
    const line = await db.collection("memberships").distinct("email", { deal: "claude", stoppedAt: { $exists: false }, leftQueueAt: { $exists: false } });
    const done = new Set((await db.collection("mailings").findOne({ _id: SLUG }))?.sent ?? []);
    emails = line.filter((e) => !done.has(e));
  } else throw new Error("preview <email...> | send");

  let sent = 0, failed = 0;
  for (let i = 0; i < emails.length; i += 50) {
    const chunk = emails.slice(i, i + 50);
    const watchers = await db.collection("watchers").find({ email: { $in: chunk }, stoppedAt: { $exists: false } }).toArray();
    const ok = [];
    await Promise.all(watchers.map(async (w) => {
      const stop = stopUrl(w.stopToken);
      const c = content(stop);
      try {
        await sgMail.send({
          to: w.email,
          from: { email: "hello@claudecoupons.com", name: "Oleksandr from Claude Coupons" },
          subject: c.subject, text: c.text, html: c.html,
          headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        });
        ok.push(w.email); sent++;
      } catch { failed++; }
    }));
    if (step === "send" && ok.length) await db.collection("mailings").updateOne({ _id: SLUG }, { $addToSet: { sent: { $each: ok } }, $set: { updatedAt: new Date() } }, { upsert: true });
    console.log(`${Math.min(i + 50, emails.length)}/${emails.length}: sent ${sent}, failed ${failed}`);
  }
  console.log(`done: sent ${sent}, failed ${failed}`);
  process.exit(0);
})();
