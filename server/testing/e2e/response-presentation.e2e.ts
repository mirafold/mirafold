import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import type { Browser } from "playwright-core";
import { SessionCheckpointStore } from "../../sessions/persistence/session-store";
import { startDaemon } from "../itest-harness";
import { PRESENTATION_CODE, PRESENTATION_PROMPT, presentationReviewMessages } from "../fixtures/response-presentation";
import { assertAxeClean, launchChrome, noSideScroll, PHONE_CONTEXT } from "./e2e-harness";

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
          nestedContained: [...response.querySelectorAll("blockquote .markdown-fence, li .markdown-fence")].every(el => el.getBoundingClientRect().right <= el.parentElement!.getBoundingClientRect().right + 1),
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
      assert.equal(shape.nestedContained, true);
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
