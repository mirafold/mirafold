import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Browser } from "playwright-core";
import type { SessionMsg } from "../../protocol";
import { SessionCheckpointStore } from "../../sessions/persistence/session-store";
import { createSession, startDaemon } from "../itest-harness";
import { PRESENTATION_CODE, PRESENTATION_PROMPT, presentationReviewMessages, presentationText } from "../fixtures/response-presentation";
import { assertAxeClean, launchChrome, noSideScroll, PHONE_CONTEXT, withFreshMockPage } from "./e2e-harness";

let browser: Browser;
before(async () => { browser = await launchChrome(); });
after(async () => { await browser?.close(); });

for (const phone of [false, true]) {
  test(`response presentation: ${phone ? "phone" : "desktop"} reading widths, literal requests, code and retained errors`, async () => {
    const dir = mkdtempSync("/tmp/mirafold-presentation-");
    const messages = presentationReviewMessages();
    new SessionCheckpointStore(dir).write({ version: 1, id: "presentation", cwd: dir, bangCwd: dir, backend: { agent: "codex", kind: "none", live: false }, promptOptions: [], buffer: messages, nextSeq: messages.length + 1, name: "Presentation", status: "idle", lastActivity: 1, createdAt: 1 });
    const daemon = await startDaemon({ MIRAFOLD_TOKEN: "presentation", MIRAFOLD_SESSION_DIR: dir }, { built: true });
    const context = await browser.newContext({ ...(phone ? PHONE_CONTEXT : { viewport: { width: 1440, height: 1000 } }), permissions: ["clipboard-read", "clipboard-write"] });
    try {
      const page = await context.newPage();
      const errors: Error[] = [];
      page.on("pageerror", e => errors.push(e));
      await page.goto(`http://127.0.0.1:${daemon.port}/s/presentation?token=presentation`);
      await page.locator(".turn-assistant", { hasText: "Review the failing assertion" }).waitFor();
      assert.equal(await page.locator(".turn-user-text").textContent(), PRESENTATION_PROMPT);
      assert.equal(await page.locator(".turn-user .glyph, .turn-user h2, .turn-user code").count(), 0);
      assert.match(await page.locator(".tool-block.is-error .tool-output").innerText(), /timeout assertion needs review/);
      assert.equal(await page.locator(".tool-block.is-error .tool-output").isVisible(), true, "failed tool output remains visible");
      assert.equal(await page.locator(".tool-block.is-error").getByRole("button", { name: /Hide details$/ }).getAttribute("aria-expanded"), "true");

      const shape = await page.evaluate(() => {
        const response = document.querySelector(".response-document")!;
        const prose = response.querySelector(".turn-assistant > p")!;
        const title = response.querySelector("h1")!;
        const fence = response.querySelector(".turn-assistant > .markdown-fence")!;
        const code = fence.querySelector("code")!;
        const painting = response.querySelector(".turn-render > .rc-code")!;
        return {
          response: response.getBoundingClientRect().width,
          prose: prose.getBoundingClientRect().width,
          title: title.getBoundingClientRect().width,
          fence: fence.getBoundingClientRect().width,
          painting: painting.getBoundingClientRect().width,
          card: response.querySelector(".rc-card")!.getBoundingClientRect().width,
          codeSize: Number.parseFloat(getComputedStyle(code).fontSize),
          paintingCodeSize: Number.parseFloat(getComputedStyle(painting.querySelector("code")!).fontSize),
          codeOverflow: code.scrollWidth > code.clientWidth,
          nested: [...response.querySelectorAll("blockquote .markdown-fence, li .markdown-fence")].map(el => {
            const container = el.closest("blockquote, li")!;
            const outer = container.getBoundingClientRect(), inner = el.getBoundingClientRect();
            return { parent: container.tagName, code: el.querySelector("code")?.textContent,
              contained: inner.width > 0 && inner.left >= outer.left - 1 && inner.right <= outer.right + 1 };
          }),
          userFont: getComputedStyle(document.querySelector(".turn-user")!).fontFamily,
          bodyFont: getComputedStyle(document.body).fontFamily,
          toolFont: getComputedStyle(document.querySelector(".tool-detail")!).fontFamily,
          staticArrival: [...document.querySelectorAll(".turn-user, .turn-assistant, .tool-block, .response-document .rc")].every(el => getComputedStyle(el).animationName === "none"),
        };
      });
      assert.equal(shape.userFont, shape.bodyFont);
      assert.notEqual(shape.toolFont, shape.bodyFont, "commands retain technical typography");
      assert.ok(Math.abs(shape.title - shape.prose) <= 1, "headings use the body-derived reading measure");
      assert.ok(Math.abs(shape.card - shape.prose) <= 1, "text painting aligns with prose");
      assert.ok(Math.abs(shape.fence - shape.painting) <= 1, "both code representations use the rich measure");
      if (!phone) assert.ok(shape.fence > shape.prose + 100, "Markdown code can use the available technical width");
      assert.ok(shape.codeSize >= 13 && shape.codeSize <= 14);
      assert.equal(shape.codeSize, shape.paintingCodeSize);
      assert.equal(shape.codeOverflow, true);
      assert.deepEqual(shape.nested, [
        { parent: "BLOCKQUOTE", code: "const nested = true;\n", contained: true },
        { parent: "LI", code: "const insideList = true;\n", contained: true },
      ]);
      assert.equal(shape.staticArrival, true);

      const copy = page.locator(".turn-assistant > .markdown-fence .rc-copy").first();
      await copy.click();
      await page.locator(".turn-assistant > .markdown-fence .rc-copy", { hasText: "copied" }).first().waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), PRESENTATION_CODE);
      await noSideScroll(page);
      await assertAxeClean(page, "response presentation");
      if (phone) {
        await page.setViewportSize({ width: 320, height: 844 });
        await noSideScroll(page);
        const input = await page.locator(".turn-user").boundingBox();
        const text = await page.locator(".turn-user-text").boundingBox();
        assert.ok(input && text && text.x - input.x <= 14, "phone request has no orphaned prompt-glyph column");
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
      await daemon.stop();
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

test("response presentation: hostile Markdown stays inert in prose, requests, and text paintings", async () => {
  const dir = mkdtempSync("/tmp/mirafold-presentation-security-");
  const hostile = '<script>window.__presentationPwned=1</script> <img src="/missing" onerror="window.__presentationPwned=1"> <style>body{display:none}</style>\n\n'
    + '[bad-js](javascript:alert%281%29) [bad-case](JaVaScRiPt:alert%281%29) [bad-entity](java&#x73;cript:alert%281%29) [bad-data](data:text/html,blocked)\n\n'
    + '![bad-image](javascript:alert%281%29) ![bad-svg](data:image/svg+xml;base64,PHN2Zz4=)\n\n'
    + '[ordinary link](https://example.test/allowed)';
  const messages: SessionMsg[] = [
    { type: "user_prompt", text: hostile },
    { type: "text_delta", text: hostile },
    { type: "render", id: "hostile-card", component: "card", props: { title: "Untrusted input", body: hostile, kind: "info" } },
    { type: "turn_end" },
  ];
  new SessionCheckpointStore(dir).write({ version: 1, id: "presentation-security", cwd: dir, bangCwd: dir, backend: { agent: "codex", kind: "none", live: false }, promptOptions: [], buffer: messages.map((m, i) => ({ ...m, seq: i + 1 })), nextSeq: messages.length + 1, name: "Untrusted Markdown", status: "idle", lastActivity: 1, createdAt: 1 });
  const daemon = await startDaemon({ MIRAFOLD_TOKEN: "presentation-security", MIRAFOLD_SESSION_DIR: dir }, { built: true });
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.route("https://example.test/**", route => route.abort());
    await page.goto(`http://127.0.0.1:${daemon.port}/s/presentation-security?token=presentation-security`);
    await page.locator(".rc-card-title", { hasText: "Untrusted input" }).waitFor();
    assert.equal(await page.locator(".turn-user-text").textContent(), hostile);
    for (const selector of [".turn-assistant", ".rc-card"]) {
      const content = page.locator(selector);
      assert.equal(await content.locator("script, style, iframe, [onerror], [onclick]").count(), 0, `${selector}: raw HTML must not become elements or event handlers`);
      for (const label of ["bad-js", "bad-case", "bad-entity", "bad-data"]) {
        assert.equal(await content.getByText(label, { exact: true }).isVisible(), true);
        assert.equal(await content.getByRole("link", { name: label, exact: true }).count(), 0, `${selector}: ${label} must not be a link`);
      }
      for (const label of ["bad-image", "bad-svg"]) assert.equal(await content.getByAltText(label).getAttribute("src"), null, `${selector}: hostile image source must be absent`);
      assert.equal(await content.getByRole("link", { name: "ordinary link" }).getAttribute("href"), "https://example.test/allowed");
      assert.equal(await content.getByRole("link", { name: "ordinary link" }).getAttribute("rel"), "noopener noreferrer");
      assert.match(await content.innerText(), /<script>window\.__presentationPwned=1<\/script>/, "raw source remains readable text");
    }
    assert.equal(await page.evaluate(() => (window as Window & { __presentationPwned?: number }).__presentationPwned), undefined);
    await page.locator(".prompt-box textarea").fill("The shell still works");
    assert.equal(await page.locator(".prompt-box textarea").inputValue(), "The shell still works");
  } finally {
    await context.close();
    await daemon.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("streaming Markdown preserves selections and code controls across appends and late definitions", async () => {
  const token = "streaming-markdown";
  await withFreshMockPage(browser, { token, context: { permissions: ["clipboard-read", "clipboard-write"] } }, async (page, base) => {
    const { client, sessionId } = await createSession(Number(new URL(base).port), "claude-code", { token });
    client.close();
    let emit!: (message: SessionMsg) => void;
    const append = (text: string) => emit({ type: "text_delta", text });
    await page.routeWebSocket("**/ws", socket => {
      const server = socket.connectToServer();
      emit = message => socket.send(JSON.stringify(message));
      server.onMessage(raw => {
        socket.send(raw);
        if (JSON.parse(String(raw)).type === "replay_complete") {
          emit({ type: "user_prompt", text: "Explain this" });
          append("Keep this selection.\n\n~~~ts\nconst a = 1;\n~~~\n\n[reference]\n\n");
        }
      });
    });
    await page.goto(`${base}/s/${sessionId}`);
    const row = page.locator(".turn-assistant");
    const code = row.locator(".markdown-fence code.hljs");
    await code.waitFor();
    const original = await code.elementHandle();
    await row.locator("p").first().evaluate(el => window.getSelection()!.selectAllChildren(el));
    append("| A | B |\n| --- | --- |\n| one | two |\n\n");
    await row.getByRole("cell", { name: "two" }).waitFor();
    assert.equal(await page.evaluate(() => window.getSelection()?.toString()), "Keep this selection.");
    const copy = row.locator(".markdown-fence .rc-copy");
    await copy.focus();
    append("[reference]: https://example.test/docs\n\n[blocked](javascript:alert%281%29)");
    const link = row.getByRole("link", { name: "reference" });
    await link.waitFor();
    assert.equal(await link.getAttribute("href"), "https://example.test/docs");
    assert.equal(await row.getByRole("link").count(), 1);
    assert.equal(await code.evaluate((el, previous) => el === previous, original), true);
    assert.equal(await copy.evaluate(el => el === document.activeElement), true);
    await copy.press("Enter");
    await row.locator(".rc-copy", { hasText: "copied" }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "const a = 1;");
    emit({ type: "turn_end" });
    await page.locator(".activity-line").waitFor({ state: "detached" });
    assert.equal(await code.evaluate((el, previous) => el === previous, original), true);
  });
});

test("performance content comparison excludes only decoration and preserves literal glyphs", async () => {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.setContent('<main><div class="turn-user"><span class="glyph">❯</span><span>request❯literal</span></div><div class="turn-assistant">answer❯literal</div><div class="turn-user turn-bang"><span class="glyph">❯</span><span>command</span></div></main>');
    assert.equal(await page.locator("main").evaluate(presentationText), "request❯literalanswer❯literal❯command");
    assert.equal(await page.locator(".turn-user:not(.turn-bang) > .glyph").count(), 1, "comparison must not mutate the real transcript");
  } finally {
    await context.close();
  }
});

test("completion study measures each end separately after a final live change", { timeout: 120_000 }, async () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
  const out = mkdtempSync("/tmp/mirafold-completion-repeats-");
  try {
    await promisify(execFile)(process.execPath, ["--import", "tsx", "scripts/check-response-presentation-performance.ts",
      "--baseline", root, "--candidate", root, "--out", out, "--cases", "code-table", "--cpu", "1",
      "--runs", "1", "--warmups", "1", "--updates", "5", "--completion-repeats", "3", "--all-traces", "--diagnostic"],
    { cwd: root, timeout: 100_000 });
    const read = (file: string) => JSON.parse(readFileSync(path.join(out, file), "utf8"));
    const [result] = read("results.json");
    assert.equal(result.metric, "completion");
    assert.equal(result.sampleCount, 3);
    assert.equal(result.workBudgetPassed, false);
    const completions = read("code-table-1x.completions.json");
    for (const side of [0, 1]) {
      assert.equal(completions[side][0].length, 3);
      assert.equal(result[side ? "candidate" : "baseline"].max,
        Math.max(...completions[side][0].map((s: { total: number }) => s.total)));
      const traces = read(`code-table-1x-${side}.trace.json`).turns;
      assert.equal(traces.length, 3);
      for (const events of traces) {
        const marks = events.filter((e: { name: string }) => e.name.startsWith("rp:begin:"));
        assert.deepEqual(marks.map((e: { name: string }) => e.name), ["rp:begin:0", "rp:begin:1"]);
      }
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("presentation performance driver records real turn completion separately from streaming", { timeout: 120_000 }, async () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
  const out = mkdtempSync("/tmp/mirafold-completion-probe-");
  try {
    // A body mutation is not necessarily completion: ActivityLine ticks
    // while a turn is still live. Reproduce that ordering before delivering
    // turn_end, without adding instrumentation to the shipped application.
    const preload = path.join(out, "completion-noise.mjs");
    writeFileSync(preload, `
      import { chromium } from ${JSON.stringify(import.meta.resolve("playwright-core"))};
      const launch = chromium.launch.bind(chromium);
      chromium.launch = async (...args) => {
        const browser = await launch(...args);
        const create = browser.newContext.bind(browser);
        browser.newContext = async (...options) => {
          const context = await create(...options);
          await context.addInitScript(() => {
            const dispatch = WebSocket.prototype.dispatchEvent;
            WebSocket.prototype.dispatchEvent = function(event) {
              if (event instanceof MessageEvent && JSON.parse(event.data).type === 'turn_end') {
                document.querySelector('.activity-line')?.append(document.createTextNode('probe tick'));
                setTimeout(() => dispatch.call(this, event), 80);
                return true;
              }
              return dispatch.call(this, event);
            };
          });
          return context;
        };
        return browser;
      };
    `);
    await promisify(execFile)(process.execPath, ["--import", preload, "--import", "tsx", "scripts/check-response-presentation-performance.ts",
      "--baseline", root, "--candidate", root, "--out", out, "--cases", "prose,tools", "--cpu", "1", "--runs", "1", "--warmups", "0", "--updates", "3", "--diagnostic"],
    { cwd: root, timeout: 100_000, maxBuffer: 1024 * 1024 });
    const results = JSON.parse(readFileSync(path.join(out, "results.json"), "utf8"));
    assert.equal(results.length, 2);
    for (const result of results) {
      assert.equal(result.sampleCount, 3, "completion is not pooled into streaming statistics");
      assert.equal(result.completion.samplesPerSide, 1);
      assert.equal(result.completion.diagnosticOnly, true, "smoke samples cannot certify the tail budget");
      const samples = JSON.parse(readFileSync(path.join(out, `${result.kind}-1x.completions.json`), "utf8"));
      assert.equal(samples.length, 2);
      for (const side of [0, 1]) {
        assert.equal(samples[side].length, 1);
        assert.equal(samples[side][0].length, 1);
        assert.ok(samples[side][0][0].total > 0);
        assert.ok(samples[side][0][0].commitMs >= 60, "an earlier activity tick must not be recorded as completion");
        const trace = JSON.parse(readFileSync(path.join(out, `${result.kind}-1x-${side}.trace.json`), "utf8")).traceEvents;
        const begin = trace.find((e: { name: string }) => e.name === "rp:begin:3");
        const commit = trace.find((e: { name: string }) => e.name === "rp:commit:3");
        const end = trace.find((e: { name: string }) => e.name === "rp:end:3");
        assert.ok(begin && commit && end && begin.ts < commit.ts && commit.ts <= end.ts, "turn_end must be inside a measured rendered interval");
      }
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
