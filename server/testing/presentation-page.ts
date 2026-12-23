import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import type { Browser, BrowserContext } from "playwright-core";
import type { Daemon } from "./itest-harness";

// Kept separate from the CLI so partial setup failures can be exercised
// without starting a browser or a real daemon.
export async function setupPresentationPage(options: {
  browser: Pick<Browser, "newContext">;
  startDaemon: () => Promise<Pick<Daemon, "port" | "stop">>;
  token: string;
  probe: string;
  stylesheet?: { body: Buffer };
}) {
  const { browser, token, probe, stylesheet } = options;
  const daemon = await options.startDaemon();
  let context: BrowserContext | undefined;
  try {
    context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(probe);
    let interceptedStylesheets = 0;
    if (stylesheet) await context.route("**/assets/*.css", route => {
      interceptedStylesheets++;
      return route.fulfill({ contentType: "text/css", body: stylesheet.body });
    });
    await page.goto(`http://127.0.0.1:${daemon.port}/?token=${token}`);
    if (stylesheet) assert.equal(interceptedStylesheets, 1, "stylesheet diagnostic requires exactly one entry stylesheet");
    await page.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await page.locator(".prompt-box textarea").waitFor();
    const cdp = await context.newCDPSession(page);
    return { page, context, cdp, daemon, errors };
  } catch (error) {
    const cleanup = await Promise.allSettled([
      Promise.resolve().then(() => context?.close()),
      Promise.resolve().then(() => daemon.stop()),
    ]);
    const failures = cleanup.flatMap(result => result.status === "rejected" ? [result.reason] : []);
    if (failures.length) throw new AggregateError([error, ...failures], "presentation page setup and cleanup failed", { cause: error });
    throw error;
  }
}

// Raw JavaScript avoids tsx's non-serializable keepNames helpers. The only
// instrumentation is in this isolated browser; nothing ships in the app.
const installProbe = `(() => {
  const Original = window.WebSocket;
  window.WebSocket = class extends Original {
    constructor(...args) {
      super(...args);
      if (!String(args[0]).includes('/ws')) return;
      window.__rpSocket = this;
      this.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'session_created') window.__rpSession = message;
      });
    }
  };
})()`;

export async function setupBuiltPresentationPage(browser: Browser, root: string, token: string, stylesheet?: { body: Buffer }) {
  const harness = await import(pathToFileURL(path.join(root, "server/testing/itest-harness.ts")).href);
  return setupPresentationPage({ browser, token, probe: installProbe, stylesheet,
    startDaemon: () => harness.startDaemon({ MIRAFOLD_TOKEN: token }, { built: true }) });
}

export async function buildIdentity(root: string) {
  const html = await readFile(path.join(root, "dist/index.html"), "utf8");
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"/]+\.(?:js|css))"/g)].map(match => match[1]);
  assert.ok(assets.some(asset => asset.endsWith(".js")) && assets.some(asset => asset.endsWith(".css")), "built JavaScript and CSS assets required");
  assert.ok(assets.every(asset => !/\/(?:\.env|[^/]+\.env)(?:\.|$)/.test(asset)), "dotenv filenames are excluded from build identity");
  const hashes: Record<string, string> = {};
  for (const asset of assets) hashes[asset] = createHash("sha256").update(await readFile(path.join(root, "dist", asset))).digest("hex");
  return hashes;
}
