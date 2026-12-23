// Headless Chrome for the scripts that draw this site's images. It runs with a throwaway
// profile and is driven over the DevTools protocol with Node's built-in fetch and WebSocket
// (Node 22+), so there's nothing to install.
//
// Needs Google Chrome (or CHROME_PATH) and cwebp (`brew install webp`).
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function fail(message) {
  console.error(message);
  process.exit(1);
}

/** A file's name for the log: from the repo's root when it's inside it. */
export const shortPath = (file) => (file.startsWith(ROOT + path.sep) ? path.relative(ROOT, file) : file);

/** An @font-face with the font inlined, so a page needs nothing from disk or the network. */
export const fontFace = (family, file, extra = "") =>
  `@font-face{font-family:"${family}";font-weight:100 900;font-display:block;${extra}src:url(data:font/woff2;base64,${readFileSync(file).toString("base64")}) format("woff2")}`;

export const GEIST = path.join(ROOT, "node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2");

export function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

/** Start Chrome, hand its page to `draw`, and always clean up after. `gpu` turns WebGL on. */
export async function withPage(draw, { gpu = false } = {}) {
  const chrome = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => p && existsSync(p));
  if (!chrome) fail("Google Chrome not found. Install it or set CHROME_PATH.");
  try {
    execFileSync("cwebp", ["-version"], { stdio: "ignore" });
  } catch {
    fail("cwebp not found. Install it with `brew install webp`.");
  }

  const work = mkdtempSync(path.join(tmpdir(), "site-images-"));
  const profile = path.join(work, "profile");
  const browser = spawn(chrome, [
    "--headless", ...(gpu ? [] : ["--disable-gpu"]), "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    // a fresh profile on macOS otherwise asks the keychain for Chrome's storage key
    "--use-mock-keychain",
    "--disable-background-networking", "--disable-sync", "--disable-extensions", "--disable-component-update",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ], { stdio: "ignore" });

  // leave nothing behind, not even when the script is stopped half way
  const clean = () => {
    browser.kill("SIGKILL");
    rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  const signals = ["SIGINT", "SIGTERM", "SIGHUP"], quit = () => {
    browser.once("exit", () => process.exit(1));
    browser.kill();
    setTimeout(() => process.exit(1), 3000);
  };
  process.once("exit", clean);
  signals.forEach((s) => process.on(s, quit));
  // and don't wait for a Chrome that's gone
  const gone = new Promise((_, reject) => browser.once("exit", () => reject(new Error("Chrome quit unexpectedly"))));
  gone.catch(() => {});

  let cdp;
  const run = async () => {
    const port = await until(() => readFileSync(path.join(profile, "DevToolsActivePort"), "utf8").split("\n")[0], 20_000, "Chrome didn't start");
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp = await connect(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await draw(pageOf(cdp, work));
  };
  try {
    await Promise.race([run(), gone]);
  } finally {
    cdp?.close();
    browser.kill();
    await Promise.race([gone.catch(() => {}), new Promise((done) => setTimeout(done, 3000).unref())]);
    process.off("exit", clean);
    signals.forEach((s) => process.off(s, quit));
    clean();
  }
}

/** The handful of things the scripts do with a page. */
function pageOf(cdp, work) {
  const page = {
    /** The viewport in CSS pixels, and how many image pixels each one gets. */
    size: (width, height, scale = 1, mobile = false) =>
      cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile }),

    /** Run `code` in every page before its own scripts. */
    before: (code) => cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: code }),

    async goto(url) {
      const loaded = cdp.next("Page.loadEventFired");
      const { errorText } = await cdp.send("Page.navigate", { url });
      if (errorText) throw new Error(`Couldn't open ${url} (${errorText})`);
      await loaded;
      // the fonts, then two frames, so nothing is ever captured in a fallback font
      await page.run("document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))");
    },

    async html(markup) {
      const file = path.join(work, "page.html");
      writeFileSync(file, markup);
      await page.goto(pathToFileURL(file).href);
    },

    /** Evaluate an expression in the page and return its (JSON) value, awaiting promises. */
    async run(expression) {
      const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    },

    /** Wait until an expression turns truthy in the page. */
    async waitFor(expression, message, ms = 20_000) {
      for (const end = Date.now() + ms; !(await page.run(`!!(${expression})`)); await sleep(100)) if (Date.now() > end) throw new Error(message);
    },

    /** Photograph the page, or `clip` of it, into a WebP at `file`. */
    async shoot(file, quality, { clip, transparent = false } = {}) {
      if (transparent) await cdp.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png", ...(clip && { clip: { ...clip, scale: 1 } }) });
      const png = path.join(work, "shot.png");
      writeFileSync(png, Buffer.from(data, "base64"));
      mkdirSync(path.dirname(file), { recursive: true });
      execFileSync("cwebp", ["-quiet", ...quality, png, "-o", file]);
    },
  };
  return page;
}

/** A minimal DevTools-protocol client: send() resolves with the result, next() with the next event. */
function connect(url) {
  const ws = new WebSocket(url);
  const pending = new Map();
  const waiting = new Map();
  let id = 0;
  ws.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method && waiting.has(msg.method)) {
      waiting.get(msg.method)(msg.params);
      waiting.delete(msg.method);
    }
  });
  const timed = (promise, label) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`Chrome timed out on ${label}`)), 45_000).unref())]);
  return new Promise((resolve, reject) => {
    ws.addEventListener("error", () => reject(new Error("Couldn't connect to Chrome")));
    ws.addEventListener("open", () => resolve({
      send: (method, params = {}) => timed(new Promise((res, rej) => {
        pending.set(++id, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id, method, params }));
      }), method),
      next: (event) => timed(new Promise((res) => waiting.set(event, res)), event),
      close: () => ws.close(),
    }));
  });
}

async function until(read, ms, message) {
  const end = Date.now() + ms;
  for (;;) {
    try {
      const value = read();
      if (value) return value;
    } catch {}
    if (Date.now() > end) throw new Error(message);
    await sleep(100);
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
