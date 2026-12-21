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
