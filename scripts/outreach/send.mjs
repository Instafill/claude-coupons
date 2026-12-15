// Sends ONE sponsor-outreach email from hello@claudecoupons.com through SendGrid, with replies
// going to the sender's own inbox (hello@ only forwards to Oleksandr). Plain text, no click or
// open tracking, so it reads like a person wrote it. A local log stops the same address getting
// a second first email by mistake.
//
// Run from the repo root (needs SENDGRID_API_KEY in .env.local):
//   node --env-file=.env.local scripts/outreach/send.mjs --to founder@company.com \
//     --subject "Your logo in front of 2,000 Claude users next week" --body email.txt [--dry]
//
// Options:
//   --body <file>     plain-text body (first line "Hi Name," and so on); or --text "<body>"
//   --from-name       default "$OUTREACH_NAME" or "Eugene from Claude Coupons"
//   --reply-to        default "$OUTREACH_REPLY_TO" or eugene@botmakers.net
//   --again           allow a second email to an address already in the log (a follow-up)
//   --dry             print what would be sent, send nothing
// Log: $OUTREACH_LOG or ~/claudecoupons-outreach/sent.csv (date, to, subject, status). The log
// stays on your machine; it is not in the repo.
//
// Rules: one person, one personal email. Nobody tied to Russia (the script refuses .ru/.su/.рф).
import { readFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flag = (name) => args.includes(`--${name}`);

const to = (opt("to") || "").trim().toLowerCase();
const subject = opt("subject");
const bodyFile = opt("body");
const text = opt("text") ?? (bodyFile ? readFileSync(bodyFile, "utf8") : undefined);
const fromName = opt("from-name") || process.env.OUTREACH_NAME || "Eugene from Claude Coupons";
const replyTo = opt("reply-to") || process.env.OUTREACH_REPLY_TO || "eugene@botmakers.net";
const logFile = process.env.OUTREACH_LOG || path.join(homedir(), "claudecoupons-outreach", "sent.csv");

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || !subject || !text?.trim()) {
  console.error("usage: send.mjs --to <email> --subject <text> --body <file> | --text <body> [--dry] [--again]");
  process.exit(1);
}
if (/\.(ru|su|xn--p1ai)$/i.test(to.split("@")[1]) || /\.рф$/i.test(to)) {
  console.error("refused: Russian domain (house rule: nobody tied to Russia)");
  process.exit(1);
}

mkdirSync(path.dirname(logFile), { recursive: true });
const sentBefore = existsSync(logFile)
  ? readFileSync(logFile, "utf8").split("\n").some((l) => l.split(",")[1] === to && l.endsWith(",sent"))
  : false;
if (sentBefore && !flag("again")) {
  console.error(`refused: ${to} already got an email (see ${logFile}); add --again for a follow-up`);
  process.exit(1);
}

const msg = {
  personalizations: [{ to: [{ email: to }] }],
  from: { email: "hello@claudecoupons.com", name: fromName },
  reply_to: { email: replyTo },
  subject,
  content: [{ type: "text/plain", value: text.replace(/\r\n/g, "\n").trim() + "\n" }],
  tracking_settings: { click_tracking: { enable: false, enable_text: false }, open_tracking: { enable: false } },
  categories: ["sponsor-outreach"],
};

if (flag("dry")) {
  console.log(`DRY RUN, nothing sent\nFrom: ${fromName} <hello@claudecoupons.com>\nReply-To: ${replyTo}\nTo: ${to}\nSubject: ${subject}\n\n${msg.content[0].value}`);
  process.exit(0);
}
if (!process.env.SENDGRID_API_KEY) {
  console.error("SENDGRID_API_KEY is missing: run with --env-file=.env.local from the repo root");
  process.exit(1);
}

const r = await fetch("https://api.sendgrid.com/v3/mail/send", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify(msg),
});
const status = r.ok ? "sent" : `error ${r.status}`;
appendFileSync(logFile, `${new Date().toISOString()},${to},"${subject.replace(/"/g, "'")}",${status}\n`);
if (!r.ok) {
  console.error(`SendGrid refused (${r.status}): ${(await r.text()).slice(0, 300)}`);
  process.exit(1);
}
console.log(`sent to ${to} (replies go to ${replyTo}); logged in ${logFile}`);
