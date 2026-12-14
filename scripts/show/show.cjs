// The show: runs a live draw with the site's own code against production (no operator route,
// no CRON_SECRET). Run from the repo root, with the production .env.local in place:
//   node --env-file=.env.local --require ./dns-fix.cjs scripts/show/show.cjs held   Claude links waiting
//   ... dead <passId> [passId...]   retire links that turned out dead
//   ... check                       what would happen, nothing sent
//   ... go <minutes> <passId> [passId...]   open the room N minutes out with those links, film its last 10 minutes, send to all
//       (SPONSOR=buildershq in the environment names the draw's sponsor, a slug from src/lib/sponsors.ts)
//   ... remind <id> | status <id> | chat <id> | close <id>
// SHOW_OPERATOR=<your email> makes you the host: you watch (never join) and get your own room link.
// Films and logs go to SHOW_DIR, by default ~/claudecoupons-show (outside the repo: films are large).
process.env.NEXT_PUBLIC_BASE_URL = "https://claudecoupons.com"; // links in the emails, never localhost
const { spawn } = require("node:child_process");
const { openSync, mkdirSync } = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const ROOT = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const DIR = (process.env.SHOW_DIR || path.join(os.homedir(), "claudecoupons-show")).replace(/\\/g, "/");
mkdirSync(DIR, { recursive: true });
const OPERATOR = (process.env.SHOW_OPERATOR || "alex@botmakers.net").trim().toLowerCase();
const HOSTS = [...new Set([OPERATOR, "alex@botmakers.net", "recorder@claudecoupons.com"])];

(async () => {
  const { createJiti } = require(`${ROOT}/node_modules/jiti`);
  const jiti = createJiti(__filename, { alias: { "@": `${ROOT}/src` } });
  const draw = await jiti.import(`${ROOT}/src/lib/draw.ts`);
  const mongoose = require(`${ROOT}/node_modules/mongoose`);
  const [step, arg] = process.argv.slice(2);

  const { dbConnect } = await jiti.import(`${ROOT}/src/lib/mongodb.ts`);
  if (step === "held") {
    await dbConnect();
    const held = await mongoose.connection.db.collection("passes").find({ deal: "claude", status: "held" }).sort({ createdAt: 1 }).toArray();
    if (!held.length) console.log("No Claude links waiting.");
    for (const p of held)
      console.log(`${p._id}  ${p.createdAt.toISOString().slice(0, 10)}  used ${p.unlockCount}/3  https://claude.ai/referral/${p.code}`);
  } else if (step === "dead") {
    await dbConnect();
    const ids = process.argv.slice(3).map((x) => new mongoose.Types.ObjectId(x));
    const r = await mongoose.connection.db.collection("passes").updateMany({ _id: { $in: ids }, status: "held" }, { $set: { status: "dead" } });
    console.log(`retired ${r.modifiedCount} of ${ids.length}`);
  } else if (step === "check") {
    await dbConnect();
    const db = mongoose.connection.db;
    const pass = await db.collection("passes").findOne({ deal: "claude", status: "held" });
    const line = await db.collection("memberships").countDocuments({ deal: "claude", stoppedAt: { $exists: false }, leftQueueAt: { $exists: false } });
    const open = await db.collection("draws").countDocuments({ status: { $ne: "closed" }, test: false });
    console.log({ database: db.databaseName, link: `${pass?.code} ${pass?.status} used ${pass?.unlockCount}/3`, waitingInLine: line, openDraws: open, sendgrid: !!process.env.SENDGRID_API_KEY, links: process.env.NEXT_PUBLIC_BASE_URL });
  } else if (step === "go") {
    const minutes = Number(arg);
    const passIds = process.argv.slice(4);
    if (!minutes || !passIds.length) throw new Error("go <minutes> <passId> [passId...] - check each link by hand first (node ... held)");
    const at = new Date(Date.now() + minutes * 60_000);
    const opened = await draw.openDraw({ deal: "claude", drawAt: at, claimSeconds: 60, passIds, everyone: true, spectators: HOSTS, send: false, sponsor: process.env.SPONSOR || undefined });
    console.log(`sponsor: ${opened.draw.sponsor ?? "(none: Builders HQ)"}`);
    if (!opened.draw) throw new Error(`did not open: ${opened.reason}`);
    const id = opened.draw._id.toString();
    console.log(`room https://claudecoupons.com/draw/${id}  draw at ${at.toISOString()}  invited ${opened.draw.invitedCount}  spots ${opened.draw.spots.length}`);
    console.log(`your watch link: ${opened.spectatorLinks[OPERATOR]}`);
    const log = openSync(`${DIR}/show-recording.log`, "a");
    // Only the last 10 minutes before the draw are filmed (Oleksandr, 2026-12-14: "record only the last
    // 10 minutes"); record-later waits, then starts the recorder. FILM_FROM=<minutes> changes it.
    const before = String(Math.min(minutes, Number(process.env.FILM_FROM) || 10));
    spawn(process.execPath, ["--require", `${ROOT}/dns-fix.cjs`, `${ROOT}/scripts/show/record-later.cjs`, id, before], {
      cwd: ROOT, env: process.env, detached: true, windowsHide: true, stdio: ["ignore", log, log],
    }).unref();
    console.log(`filming from ${before} min before the draw -> ${DIR}/show-seg0.webm (raw; convert on kc-local)`);
    const t0 = Date.now();
    let total = 0;
    for (;;) {
      const r = await draw.sendInvites(id);
      total += r.delivered;
      console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s: sent ${total}, left ${r.remaining}`);
      if (!r.remaining || !r.delivered) break;
    }
    console.log(`draw id ${id}`);
  } else if (step === "remind") {
    const only = process.argv.slice(4);
    if (only.length) console.log(await draw.sendInvites(arg, { only, reminder: true }));
    else {
      const t0 = Date.now();
      let total = 0;
      for (;;) {
        const r = await draw.sendInvites(arg, { reminder: true });
        total += r.delivered;
        console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s: reminded ${total}, left ${r.remaining}`);
        if (!r.remaining || !r.delivered) break;
      }
    }
  } else if (step === "close") {
    console.log("chat closed:", await draw.closeChat(arg));
  } else if (step === "status") {
    console.log(await draw.drawStatus(arg));
  } else if (step === "chat") {
    for (const l of await draw.chatRecord(arg)) console.log(new Date(l.at).toISOString().slice(11, 19), l.name ?? "", l.text);
  } else {
    console.log("steps: held | dead <passId...> | check | go <minutes> <passId...> | remind <id> | status <id> | chat <id> | close <id>");
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
