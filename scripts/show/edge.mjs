// Minimal Edge-over-DevTools helper: launch (headless or a real window), one page, raw CDP.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// EDGE_PATH points at another Chromium browser (Chrome on a Mac, say) when Edge is not installed.
const EXE = [process.env.EDGE_PATH, "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => p && existsSync(p));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ headless = true, width = 1280, height = 800, flags = [] } = {}) {
  const profile = mkdtempSync(join(tmpdir(), "edge-"));
  const proc = spawn(
    EXE,
    [
      ...(headless ? ["--headless=new"] : []),
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--mute-audio",
      "--force-color-profile=srgb",
      // Keep painting even when the window is behind others or not focused: it's being filmed.
      "--disable-features=CalculateNativeWinOcclusion",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--disable-background-timer-throttling",
      `--window-size=${width},${height + (headless ? 0 : 140)}`,
      ...flags,
      "about:blank",
    ],
    { stdio: "ignore" }
  );
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 150 && !existsSync(portFile); i++) await sleep(100);
  const [port] = readFileSync(portFile, "utf8").trim().split("\n");
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = list.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, bad) => ((ws.onopen = ok), (ws.onerror = bad)));
  let n = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { ok, bad } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? bad(new Error(m.error.message)) : ok(m.result);
    } else for (const f of listeners) f(m);
  };
  const send = (method, params = {}) =>
    new Promise((ok, bad) => {
      const id = ++n;
      pending.set(id, { ok, bad });
      ws.send(JSON.stringify({ id, method, params }));
    });
  return {
    send,
    on: (f) => listeners.add(f),
    off: (f) => listeners.delete(f),
    async js(expression) {
      const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      return r.result?.value;
    },
    async close() {
      try {
        await send("Browser.close");
      } catch {}
      proc.kill();
      await sleep(500);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {}
    },
  };
}
