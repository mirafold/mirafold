import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import type { Browser, Locator } from "playwright-core";
import type { SessionMsg } from "../../protocol";
import { SessionCheckpointStore } from "../../sessions/persistence/session-store";
import { startDaemon } from "../itest-harness";
import { assertAxeClean, launchChrome, noSideScroll, PHONE_CONTEXT } from "./e2e-harness";

let browser: Browser;
before(async () => { browser = await launchChrome(); });
after(async () => { await browser?.close(); });

const messages = ([
  { type: "user_prompt", text: "Check the retry behavior." },
  { type: "thinking_delta", text: "I will check the configuration and its callers." },
  { type: "text_delta", text: "Checking the retry path." },
  { type: "tool_use", id: "saved", name: "Read", detail: "config.ts", input: { path: "config.ts" }, actions: [{ kind: "read", target: "config.ts" }] },
  { type: "tool_result", id: "saved", output: "const retries = 2;", isError: false },
  { type: "thinking_delta", text: "The callers must use the same retry count." },
  { type: "tool_use", id: "untouched", name: "Read", detail: "retry.ts", input: { path: "retry.ts" }, actions: [{ kind: "read", target: "retry.ts" }] },
  { type: "tool_result", id: "untouched", output: "Retained beginning", tail: "Retained end", omittedBytes: 1200, isError: false },
  { type: "tool_use", id: "edit", name: "Edit", detail: "config.ts", input: { file_path: "config.ts", old_string: "const retries = 2;", new_string: "const retries = 4;" } },
  { type: "tool_result", id: "edit", output: "Updated config.ts", isError: false },
  { type: "tool_use", id: "failed", name: "Bash", detail: "yarn test", input: { command: "yarn test" } },
  { type: "tool_result", id: "failed", output: "A retry assertion failed", isError: true, exitCode: 1 },
  { type: "tool_use", id: "task", name: "Agent", detail: "Inspect the callers" },
  { type: "task_update", id: "task", state: "completed", label: "Inspect the callers", report: "The callers share this configuration." },
  { type: "text_delta", text: "The retry configuration has been updated." },
  { type: "turn_end" },
] satisfies SessionMsg[]).map((message, i) => ({ ...message, seq: i + 1 }));

for (const phone of [false, true]) {
  test(`response controls: ${phone ? "phone touch" : "desktop keyboard"}, one-click group details and saved choices`, async () => {
    const dir = mkdtempSync("/tmp/mirafold-response-disclosures-");
    const store = new SessionCheckpointStore(dir);
    for (const id of ["rd-one", "rd-two"]) {
      store.write({ version: 1, id, cwd: dir, bangCwd: dir, backend: { agent: "codex", kind: "none", live: false }, promptOptions: [], buffer: messages, nextSeq: messages.length + 1, name: id, status: "idle", lastActivity: 1, createdAt: 1 });
    }
    const daemon = await startDaemon({ MIRAFOLD_TOKEN: "rd-test", MIRAFOLD_SESSION_DIR: dir }, { built: true });
    const context = await browser.newContext(phone ? { ...PHONE_CONTEXT, colorScheme: "light" } : { viewport: { width: 1280, height: 850 } });
    try {
      const page = await context.newPage();
      const errors: Error[] = [];
      page.on("pageerror", error => errors.push(error));
      const activate = async (control: Locator) => {
        if (phone) {
          assert.ok((await control.boundingBox())!.height >= 44, "touch target is at least 44 CSS pixels tall");
          await control.tap();
        } else {
          await control.focus();
          await page.keyboard.press("Space");
        }
      };
      await page.addInitScript(() => {
        // An existing reader's explicit closed choice survives this upgrade.
        if (!sessionStorage.getItem("mirafold-disclosure-rd-one")) {
          sessionStorage.setItem("mirafold-disclosure-rd-one", JSON.stringify([["tool:saved", false]]));
        }
      });
      const base = `http://127.0.0.1:${daemon.port}`;
      await page.goto(`${base}/s/rd-one?token=rd-test`);
      const reasoning = page.locator(".thinking-block").first();
      await reasoning.waitFor();
      if (phone) {
        await page.locator(".sb-settings").tap();
        await page.locator('.theme-group[aria-label="Light themes"] .theme-row', { hasText: "Standard" }).tap();
        await page.locator(".settings-close").tap();
      }
      const group = page.locator(".tool-activity-group");
      const groupControl = group.getByRole("button", { name: /^Show details: worked/ });
      assert.equal(await reasoning.locator(".thinking-text").count(), 0);
      await activate(reasoning.getByRole("button", { name: "Show reasoning", exact: true }));
      assert.match(await reasoning.locator(".thinking-text").innerText(), /configuration and its callers/);
      assert.equal(await reasoning.getByRole("button", { name: "Hide reasoning", expanded: true }).count(), 1);
      await activate(groupControl);
      const saved = group.locator(".tool-block", { has: page.locator(".tool-detail", { hasText: "config.ts" }) });
      const untouched = group.locator(".tool-block", { hasText: "retry.ts" });
      assert.equal(await saved.locator(".tool-body").count(), 0, "saved child collapse wins over the group default");
      assert.match(await untouched.locator(".tool-output").innerText(), /Retained beginning[\s\S]*1.2 KB omitted between head and tail[\s\S]*Retained end/);
      const interiorReasoning = group.locator(".thinking-block");
      assert.match(await interiorReasoning.locator(".thinking-text").innerText(), /callers must use/);
      await activate(interiorReasoning.getByRole("button", { name: "Hide reasoning", exact: true }));
      await activate(saved.getByRole("button", { name: /Show details/ }));
      await activate(untouched.getByRole("button", { name: /Hide details/ }));
      await activate(group.getByRole("button", { name: /^Hide details: worked/ }));
      assert.equal(await group.locator(".tool-block").count(), 0, "parent closes despite an explicitly open child");
      await page.reload();
      await groupControl.waitFor();
      assert.equal(await group.locator(".tool-block").count(), 0, "parent choice survives replay");
      await activate(groupControl);
      assert.equal(await saved.locator(".tool-body").count(), 1);
      assert.equal(await untouched.locator(".tool-body").count(), 0);
      assert.equal(await interiorReasoning.locator(".thinking-text").count(), 0);
      const edit = page.locator(".tool-block", { has: page.locator(".tool-name", { hasText: /^Edit$/ }) });
      assert.match(await edit.locator(".tool-edit-preview").innerText(), /const retries = 4/);
      await activate(edit.locator(".tool-head"));
      const original = edit.getByRole("button", { name: "Show original input", exact: true });
      await activate(original);
      assert.deepEqual(JSON.parse(await edit.locator(".tool-parameters .tool-code").innerText()), { file_path: "config.ts", old_string: "const retries = 2;", new_string: "const retries = 4;" });
      await activate(edit.getByRole("button", { name: "Hide original input", exact: true }));
      assert.equal(await edit.locator(".tool-parameters .tool-code").count(), 0);
      assert.match(await page.locator(".tool-block.is-error .tool-output").innerText(), /assertion failed/);
      const task = page.locator(".subagent-deck");
      await activate(task.locator(".subagent-deck-head"));
      assert.match(await task.locator(".subagent-report").innerText(), /callers share this configuration/);
      const heads = page.locator(".thinking-head, .tool-head, .tool-activity-head, .subagent-deck-head");
      for (const text of await heads.allInnerTexts()) assert.doesNotMatch(text, /[▸▾▶▼]/);
      assert.equal(await page.locator(".tool-parameters details, details.tool-parameters").count(), 0);
      await noSideScroll(page);
      await assertAxeClean(page, `response controls ${phone ? "phone" : "desktop"}`);
      mkdirSync("/tmp/mirafold-response-controls", { recursive: true });
      await page.locator(".output-zone").evaluate(el => { el.scrollTop = 0; });
      await page.screenshot({ path: `/tmp/mirafold-response-controls/test-${phone ? "phone" : "desktop"}.png`, scale: "css" });
      await page.goto(`${base}/s/rd-two`);
      await groupControl.waitFor();
      await activate(groupControl);
      assert.equal(await group.locator(".tool-body").count(), 2, "fresh session opens every untouched call");
      assert.equal(await interiorReasoning.locator(".thinking-text").count(), 1);
      await page.goto(`${base}/s/rd-one`);
      await saved.locator(".tool-body").waitFor();
      assert.equal(await untouched.locator(".tool-body").count(), 0);
      assert.equal(await interiorReasoning.locator(".thinking-text").count(), 0);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
      await daemon.stop();
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
