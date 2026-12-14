// Films a live draw room with the browser's own tab recording: a visible Edge window, the
// page captured by MediaRecorder at 30 fps on the GPU, streamed to disk, converted to MP4.
//   node record-tab.mjs <spectator enter link> <out.mp4> [maxMinutes=40]
// Stops 25 s after the room closes, or at maxMinutes.
import { execFileSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import { launch, sleep } from "./edge.mjs";

const [link, out, maxMin = "40"] = process.argv.slice(2);
if (!link || !out) throw new Error("usage: record-tab.mjs <link> <out.mp4> [maxMinutes]");
let seg = 0;
const segFile = (n) => out.replace(/\.mp4$/, `-seg${n}.webm`);
let webm = segFile(0);
writeFileSync(webm, "");
const W = 1600, H = 900, SCALE = 1.5; // 2400x1350, scaled to 1440p on encode

const b = await launch({ headless: false, width: W, height: H, flags: ["--auto-accept-this-tab-capture"] });
await b.send("Page.enable");
await b.send("Runtime.enable");
await b.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: SCALE, mobile: false });
let bytes = 0;
let lastChunk = Date.now();
await b.send("Runtime.addBinding", { name: "__chunk" });
b.on((m) => {
  if (m.method === "Runtime.bindingCalled" && m.params.name === "__chunk") {
    const buf = Buffer.from(m.params.payload, "base64");
    appendFileSync(webm, buf);
    bytes += buf.length;
    lastChunk = Date.now();
  }
});

// COOKIE=<session> with a room address signs in directly, for a session we already hold.
if (process.env.COOKIE) {
  await b.send("Network.enable");
  await b.send("Network.setCookie", { name: "cc_session", value: process.env.COOKIE, url: new URL(link).origin });
}
await b.send("Page.navigate", { url: link });
for (let i = 0; i < 20; i++) {
  await sleep(500);
  if (/\/draw\/[a-f0-9]{24}/.test((await b.js("location.pathname")) ?? "")) break;
}
let path = await b.js("location.pathname");
if (!/\/draw\/[a-f0-9]{24}/.test(path ?? "")) {
  // A local site names another port as its own address; the cookie is set either way.
  const u = new URL(link);
  await b.send("Page.navigate", { url: `${u.origin}/draw/${u.searchParams.get("draw")}` });
  await sleep(4000);
  path = await b.js("location.pathname");
}
if (!/\/draw\/[a-f0-9]{24}/.test(path ?? "")) throw new Error(`did not land in a room: ${path}`);
const id = path.split("/").pop();
// The binding is per page: add it again after the navigation, then start recording.
await b.send("Runtime.addBinding", { name: "__chunk" });
async function begin() {
// Film what every viewer sees: no "Watching" label, the page held at the top, and a clear pane
// over it so a stray mouse on the window can't scroll it or light up a hover.
await b.js(`(() => {
  const style = document.createElement("style");
  style.textContent = '[data-pill="watching"]{display:none!important} html{overflow:hidden!important}';
  document.head.appendChild(style);
  const pane = document.createElement("div");
  pane.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:transparent";
  pane.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
  document.body.appendChild(pane);
  window.scrollTo(0, 0);
  setInterval(() => window.scrollTo(0, 0), 1000);
})()`);
await sleep(2000);
const started = await b.send("Runtime.evaluate", {
  awaitPromise: true,
  userGesture: true,
  returnByValue: true,
  expression: `(async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30, width: ${W * SCALE}, height: ${H * SCALE} },
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: "include",
    });
    const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 25_000_000 });
    rec.ondataavailable = async (e) => {
      const a = new Uint8Array(await e.data.arrayBuffer());
      let s = "";
      for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000));
      window.__chunk(btoa(s));
    };
    rec.start(1000);
    window.__rec = rec;
    const t = stream.getVideoTracks()[0].getSettings();
    return type + " " + t.width + "x" + t.height + "@" + t.frameRate;
  })()`,
});
if (started.exceptionDetails) throw new Error(`recording didn't start: ${started.exceptionDetails.exception?.description ?? started.exceptionDetails.text}`);
  return started;
}
let started = await begin();
console.log(`${new Date().toISOString()} recording room ${id}: ${started.result.value}`);

const t0 = Date.now();
let closedAt = 0;
let last = "";
while (Date.now() - t0 < Number(maxMin) * 60_000) {
  await sleep(5000);
  const rs = await b.js("window.__rec ? window.__rec.state : 'none'").catch(() => 'none');
  if (rs !== 'recording') {
    // The page reloaded (the room opening does that): carry on in a new segment.
    console.log(`${new Date().toISOString()} recorder was '${rs}', restarting as segment ${seg + 1}`);
    await sleep(3000);
    seg++; webm = segFile(seg); writeFileSync(webm, "");
    await b.send("Runtime.addBinding", { name: "__chunk" });
    started = await begin();
    if (started.exceptionDetails) console.log('restart failed', started.exceptionDetails.text);
  }
  const state = await b.js(`fetch('/api/draw/${id}', {cache:'no-store'}).then(r => r.json()).then(v => v.status + ' ' + v.peopleCount + ' joined').catch(e => 'error ' + e)`);
  if (state !== last) console.log(`${new Date().toISOString()} ${state} (${(bytes / 1e6).toFixed(1)} MB)`);
  last = state;
  if (state?.startsWith("closed") && !closedAt) closedAt = Date.now();
  if (closedAt && Date.now() - closedAt > 25_000) break;
}
await b.js("window.__rec.stop()");
const stopAt = Date.now();
while (Date.now() - lastChunk < 2500 && Date.now() - stopAt < 15000) await sleep(500);
await b.close();
// No encoding here: the raw segments are converted on kc-local (its RTX 3070), as Oleksandr asked.
console.log(`${new Date().toISOString()} saved ${seg + 1} raw segment(s) next to ${out} (${(bytes / 1e6).toFixed(1)} MB recorded)`);
