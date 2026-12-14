// Starts the room's recording at a set time (default: 10 min before the draw).
//   node --env-file=.env.local --require ./dns-fix.cjs scripts/show/record-later.cjs <drawId> [minutesBefore=10]
// Run from the repo root; launch it detached (PowerShell Start-Process) so it outlives the shell.
const { spawn } = require("node:child_process");
const { openSync, mkdirSync } = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const DIR = (process.env.SHOW_DIR || path.join(require("node:os").homedir(), "claudecoupons-show")).replace(/\\/g, "/");
mkdirSync(DIR, { recursive: true });
(async () => {
  const [drawId, before = "10"] = process.argv.slice(2);
  const mongoose = require(`${ROOT}/node_modules/mongoose`);
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const d = await db.collection("draws").findOne({ _id: new mongoose.Types.ObjectId(drawId) });
  const w = await db.collection("watchers").findOne({ email: "recorder@claudecoupons.com" });
  await mongoose.disconnect();
  const link = `https://claudecoupons.com/api/watch/enter?token=${w.enterToken}&draw=${drawId}`;
  const startAt = d.drawAt.getTime() - Number(before) * 60_000;
  const log = openSync(`${DIR}/show-recording.log`, "a");
  const say = (s) => require("node:fs").appendFileSync(`${DIR}/show-recording.log`, `${new Date().toISOString()} ${s}\n`);
  say(`record-later: draw ${drawId} at ${d.drawAt.toISOString()}, filming from ${new Date(startAt).toISOString()}`);
  await new Promise((r) => setTimeout(r, Math.max(0, startAt - Date.now())));
  spawn(process.execPath, [`${ROOT}/scripts/show/record-tab.mjs`, link, `${DIR}/show.mp4`, String(Number(before) + 30)], {
    cwd: DIR, detached: true, stdio: ["ignore", log, log],
  }).unref();
  say("record-later: recorder started");
  process.exit(0);
})();
