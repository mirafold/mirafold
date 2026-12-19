import { test, before, after } from "node:test";
import { MOCK_PROMPTS } from "../fixtures/mock-prompts";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { type Browser, type Page } from "playwright-core";
import { createSession, fixtureGit as git, startDaemon, type Daemon } from "../itest-harness";
import { assertAxeClean, launchChrome, noSideScroll, typePrompt, withFreshMockSession, settled } from "./e2e-harness";
import { startOllamaFixture } from "../fixtures/ollama-fixture";
import { startRelayStub } from "../../relay/relay-stub";
import { THEMES } from "../../../web/src/themes/manifest";

// Tier-3 E2E, opt-in (`yarn test:e2e` — needs google-chrome and a fresh
// `yarn build`, which the script runs first: the daemon serves ./dist, and a
// stale build fails silently). Real browser, real typing, the daemon from the
// Tier-2 harness (credentials forced empty → MockSession) (L.2c).

const TOKEN = "e2e-token-9c2f";

let d: Daemon;
let browser: Browser;
// Two shapes (test-audit 2026-08-26): a test that only needs "a session
// exists" runs on this shared page; a test that depends on session STATE —
// what was said, what is pending, which frames exist, which rows the fleet
// holds — runs in `withFreshMockSession` (its own daemon, context, session)
// so no test can be set up, or broken, by a neighbor.
let page: Page; // carries the auth cookie across tests, like a real tab
let base: string;

// The in-page wire recorder (E2.2/E2.4): log every outgoing fs_* frame by
// patching the WebSocket prototype — ws.ts resolves send() through the
// prototype on every call, so the app's EXISTING socket is caught too. Each
// install resets the log; the patch itself lands once per window (a fresh
// navigation gets a fresh window, so re-installing after goto is correct).
const installFsRecorder = (p: Page) =>
  p.evaluate(() => {
    const w = window as unknown as { __fsSent: { type: string; path?: string }[]; __fsPatched?: boolean };
    w.__fsSent = [];
    if (!w.__fsPatched) {
      w.__fsPatched = true;
      const orig = WebSocket.prototype.send;
      WebSocket.prototype.send = function (data: Parameters<WebSocket["send"]>[0]) {
        try {
          const m = JSON.parse(String(data));
          if (String(m.type).startsWith("fs_")) {
            (window as unknown as { __fsSent: unknown[] }).__fsSent.push({ type: m.type, path: m.path });
          }
        } catch {
          /* binary or non-JSON frame — not ours */
        }
        return orig.call(this, data);
      };
    }
  });
const fsSent = (p: Page) =>
  p.evaluate(() => (window as unknown as { __fsSent: { type: string; path?: string }[] }).__fsSent);

type FolderPickerStubWindow = Window & {
  __pickerSocket?: WebSocket;
  __pickerAgents?: Record<string, unknown>;
  __pickerChoice?: string;
};

// The operating-system service has injected-process coverage in Tier 1. This
// stub keeps the browser proof on the real SocketClient -> AgentPicker path
// while replacing only the native dialog's correlated reply.
const installFolderPickerWireStub = (p: Page) =>
  p.addInitScript(() => {
    const w = window as FolderPickerStubWindow;
    const NativeWebSocket = window.WebSocket;
    const nativeSend = NativeWebSocket.prototype.send;

    window.WebSocket = new Proxy(NativeWebSocket, {
      construct(Target, args) {
        const socket = Reflect.construct(Target, args) as WebSocket;
        w.__pickerSocket = socket;
        socket.addEventListener("message", (event) => {
          try {
            const message = JSON.parse(String(event.data)) as Record<string, unknown>;
            if (message.type === "agents") w.__pickerAgents = message;
          } catch {
            // Non-JSON frames are unrelated to this local plain-wire test.
          }
        });
        return socket;
      },
    }) as typeof WebSocket;

    NativeWebSocket.prototype.send = function (data: Parameters<WebSocket["send"]>[0]) {
      try {
        const message = JSON.parse(String(data)) as { type?: string; id?: string };
        if (message.type === "pick_folder" && message.id && w.__pickerChoice) {
          queueMicrotask(() =>
            this.dispatchEvent(
              new MessageEvent("message", {
                data: JSON.stringify({
                  type: "folder_picked",
                  id: message.id,
                  path: w.__pickerChoice,
                }),
              }),
            ),
          );
          return;
        }
      } catch {
        // Preserve every ordinary frame unchanged.
      }
      nativeSend.call(this, data);
    };
  });

async function advertiseStubbedFolderPicker(p: Page, choice: string): Promise<void> {
  await p.waitForFunction(
    () => Boolean((window as FolderPickerStubWindow).__pickerAgents),
  );
  await p.evaluate((selected) => {
    const w = window as FolderPickerStubWindow;
    w.__pickerChoice = selected;
    w.__pickerSocket!.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify({ ...w.__pickerAgents, folderPicker: true }),
      }),
    );
  }, choice);
}

before(async () => {
  // MIRAFOLD_DEBUG makes the registry log every WireMsg it broadcasts, per
  // session (registry.ts): `d.logs()` is the server-side evidence when a
  // SHARED-page test wedges (did the daemon emit the turn_end, or not?).
  // Fresh-session tests run their own daemon and carry their own evidence.
  d = await startDaemon({ MIRAFOLD_TOKEN: TOKEN, MIRAFOLD_DEBUG: "1" });
  base = `http://127.0.0.1:${d.port}`;
  browser = await launchChrome();
});
after(async () => {
  await browser?.close();
  await d?.stop();
});



test("no token → 403, nothing served", async () => {
  const lockedOut = await browser.newPage();
  const res = await lockedOut.goto(`${base}/`);
  assert.equal(res?.status(), 403);
  await lockedOut.close();
});

test("?token= mints the cookie, cleans the URL, boots the shell", async () => {
  page = await browser.newPage();
  // Arm the open-turn trace for every document this page loads (flake watch,
  // 2026-07-30): the counter behind the activity indicator wedged above zero
  // and only the frame sequence can say which frame did it. Off in every
  // other context — web/src/transcript/turn-trace.ts records nothing unless this exists.
  await page.addInitScript(() => {
    (window as unknown as { __MIRAFOLD_TURN_TRACE__: string[] }).__MIRAFOLD_TURN_TRACE__ = [];
  });
  await page.goto(`${base}/?token=${TOKEN}`);
  assert.equal(page.url(), `${base}/`); // token traded for the cookie, gone from the bar
  const cookies = await page.context().cookies(base);
  assert.ok(cookies.some((c) => c.name === "mirafold_token" && c.value === TOKEN));
  assert.equal(await page.locator(".fleet-title").textContent(), "Mirafold");
});

test("the agent picker flexes to the window — no internal scrollbar through the squeeze ramp", async () => {
  // The card's vertical chrome compresses with the window (--agent-picker-squeeze in
  // styles.css) so its overflow-y:auto scrollbar is a last resort, not a
  // routine sight. The guarantee is calibrated to the credentialed picker
  // (short per-row detail lines — the state a set-up user sees); the fresh
  // credential-less picker carries paragraph-length hints, and hiding those
  // behind a scrollbar is correct, not a regression. So: a daemon whose rows
  // are mostly ready (same recipe as the R.4k test below), swept through the
  // squeeze ramp's lower band, where pre-fix EVERY height here scrolled.
  const token = "e2e-squeeze-9c2f";
  // All four rows ready (one-line details, no paragraph hints) — display
  // only, nothing is clicked, so no engine ever spawns. OpenCode's readiness
  // is an existence probe (binary + auth.json), so a stand-in binary and an
  // empty stored-credential file are enough to get the short row.
  const opencodeData = mkdtempSync(path.join(os.tmpdir(), "mirafold-squeeze-ocd-"));
  mkdirSync(path.join(opencodeData, "opencode"));
  writeFileSync(path.join(opencodeData, "opencode", "auth.json"), "{}");
  const d2 = await startDaemon({
    MIRAFOLD_TOKEN: token,
    ANTHROPIC_BASE_URL: "http://localhost:11434",
    OPENAI_API_KEY: "e2e-not-a-real-key",
    GEMINI_API_KEY: "e2e-not-a-real-key",
    OPENCODE_BIN: "/bin/true", // display-only: never spawned
    XDG_DATA_HOME: opencodeData,
  });
  const page2 = await browser.newPage();
  try {
    await page2.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    await page2.waitForSelector(".agent-picker-card");
    await page2.setViewportSize({ width: 1100, height: 1400 });
    await page2.waitForFunction(() => window.innerHeight === 1400);
    const fullGlyph = await page2.evaluate(
      () => document.querySelector(".agent-picker-glyph")!.getBoundingClientRect().height,
    );
    for (const h of [760, 745, 730]) {
      await page2.setViewportSize({ width: 1100, height: h });
      await page2.waitForFunction((height) => window.innerHeight === height, h);
      const m = await page2.evaluate(() => {
        const c = document.querySelector(".agent-picker-card")!;
        return {
          overflow: c.scrollHeight - c.clientHeight,
          glyph: document.querySelector(".agent-picker-glyph")!.getBoundingClientRect().height,
        };
      });
      assert.ok(m.overflow <= 2, `picker scrolls ${m.overflow}px internally at ${h}px window height`);
      // The fit must come from the squeeze compressing chrome, not from a
      // floor that quietly grew the full-size card.
      assert.ok(m.glyph < fullGlyph - 4, `glyph did not compress at ${h}px (${fullGlyph}px → ${m.glyph}px)`);
    }
  } finally {
    await page2.close();
    await d2.stop();
  }
});

test(
  "N2: a picked long cwd keeps its leaf visible, remains editable, and creates there",
  async () => {
    const fixture = mkdtempSync(path.join(os.tmpdir(), "mirafold-folder-picker-e2e-"));
    const picked = path.join(
      fixture,
      "a deliberately long parent directory",
      "picked leaf project",
    );
    const missing = path.join(fixture, "does not exist");
    mkdirSync(picked, { recursive: true });
    const token = "e2e-folder-picker-9c2f";
    const d2 = await startDaemon({ MIRAFOLD_TOKEN: token });
    const page2 = await browser.newPage();
    try {
      await installFolderPickerWireStub(page2);
      await page2.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
      await page2.setViewportSize({ width: 390, height: 844 });
      await noSideScroll(page2);
      await assertAxeClean(page2, "agent picker working directory");

      await advertiseStubbedFolderPicker(page2, picked);

      const cwdInput = page2.locator("#agent-picker-cwd");
      await page2.locator(".agent-picker-cwd-browse").click();
      await page2.waitForFunction(
        (expected) =>
          (document.querySelector("#agent-picker-cwd") as HTMLInputElement | null)?.value === expected,
        picked,
      );
      const chosenView = await cwdInput.evaluate((element) => {
        const input = element as HTMLInputElement;
        return {
          value: input.value,
          left: input.scrollLeft,
          max: input.scrollWidth - input.clientWidth,
          focused: document.activeElement === input,
        };
      });
      assert.equal(chosenView.value, picked, "leaf reveal must not shorten the actual cwd");
      assert.ok(chosenView.max > 40, `fixture did not overflow the input (${chosenView.max}px)`);
      assert.equal(chosenView.focused, false, "browse button should retain focus after the pick");
      assert.ok(
        chosenView.left >= chosenView.max - 1,
        `picked cwd showed its root (scrollLeft ${chosenView.left}px of ${chosenView.max}px)`,
      );

      // Focusing restores ordinary caret control: editing at the root must
      // not be dragged back to the leaf by the controlled-state update.
      await cwdInput.focus();
      await page2.keyboard.press("Home");
      await page2.keyboard.type("x");
      const editingView = await cwdInput.evaluate((element) => {
        const input = element as HTMLInputElement;
        return { value: input.value, left: input.scrollLeft, caret: input.selectionStart };
      });
      assert.equal(editingView.value, `x${picked}`);
      assert.equal(editingView.caret, 1);
      assert.ok(
        editingView.left <= 1,
        `active root edit was forced ${editingView.left}px to the leaf`,
      );

      await cwdInput.evaluate((element) => (element as HTMLInputElement).blur());
      const blurredView = await cwdInput.evaluate((element) => {
        const input = element as HTMLInputElement;
        return { left: input.scrollLeft, max: input.scrollWidth - input.clientWidth };
      });
      assert.ok(
        blurredView.left >= blurredView.max - 1,
        `blurred cwd did not return to its leaf (${blurredView.left}px of ${blurredView.max}px)`,
      );

      // A rejected cwd belongs to the value that was submitted. Replacing the
      // value must remove that stale error before the user retries creation.
      await cwdInput.fill(missing);
      await page2.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
      await page2.waitForSelector(".agent-picker-error");
      assert.match(await page2.locator(".agent-picker-error").innerText(), /no such directory/i);

      await cwdInput.fill(picked);
      assert.equal(await cwdInput.inputValue(), picked);
      await page2.locator(".agent-picker-error").waitFor({ state: "detached" });

      await page2.setViewportSize({ width: 1100, height: 800 });
      await page2.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
      await page2.waitForURL(/\/s\/[\w-]+/);
      await page2.waitForSelector(".sb-cwd");
      assert.equal(await page2.locator(".sb-cwd").getAttribute("title"), picked);
    } finally {
      await page2.close();
      await d2.stop();
      rmSync(fixture, { recursive: true, force: true });
    }
  },
);

test("agent picker → a full mock turn renders in the DOM", async () => {
  // An empty registry opens straight into "choose your agent".
  // Every credential-less row carries its one-line fix on the picker
  // itself (the harness forces all three agents credential-less) (R.4b).
  await page.waitForSelector(".agent-picker-agent-hint");
  // One hint per offerable agent (the harness forces every agent
  // credential-less) — four since the OpenCode adapter (PLAN OC.4b).
  assert.equal(await page.locator(".agent-picker-agent-hint").count(), 4);
  const opencodeRowText = await page
    .locator(".agent-picker-agent", { hasText: "OpenCode" })
    .innerText();
  assert.match(opencodeRowText, /opencode auth login/);
  assert.match(opencodeRowText, /OPENCODE_MODEL/);
  const claudeRow = page.locator(".agent-picker-agent", { hasText: "Claude Agent" });
  assert.match(await claudeRow.innerText(), /ANTHROPIC_API_KEY|`claude`/);
  // Codex offers ordinary ChatGPT login alongside the API-key path.
  const codexRowText = await page
    .locator(".agent-picker-agent", { hasText: "Codex" })
    .innerText();
  assert.match(codexRowText, /codex login/);
  assert.match(codexRowText, /OPENAI_API_KEY/);
  // The local/open-model path is named on the picker screen itself (R.4k).
  assert.match(await page.locator(".agent-picker-local-note").innerText(), /local\/open model/i);

  await claudeRow.click();
  await page.waitForURL(/\/s\/[\w-]+/);

  // The shell-drawn demo banner is up before anything else paints — a
  // mock session is unmistakably labeled, with the concrete fix named (R.4b).
  await page.waitForSelector(".demo-banner");
  const banner = await page.locator(".demo-banner").innerText();
  assert.match(banner, /demo/i);
  assert.match(banner, /no real agent/);
  assert.match(banner, /ANTHROPIC_API_KEY|`claude`/);

  // Status bar: agent then model, and the model is there from the FIRST
  // paint (session_created carries it) — no turn has run yet (2026-07-17).
  await page.waitForSelector(".sb-model");
  assert.equal(await page.locator(".sb-agent").innerText(), "claude-code");
  assert.equal(await page.locator(".sb-model").innerText(), "mock-sonnet");

  // Real typing into the real prompt box; the checklist hook is deterministic.
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["checklist"]);
  await page.keyboard.press("Enter");

  // The typed prompt echoes back as the command strip (server broadcast).
  await page.waitForSelector("text=plan it step by step", { timeout: 15_000 });
  // The live checklist paints…
  await page.waitForSelector("text=Read the current implementation", { timeout: 15_000 });
  // …and the turn runs to its streamed conclusion…
  await page.waitForSelector("text=Plan complete — all four steps done.", { timeout: 30_000 });
  // …and OUT: turn_end trails the last streamed text, and the shared-page
  // tests that follow must start from an idle session, never mid-turn
  // (a prompt sent then would be QUEUED — a different code path).
  await awaitIdle(page);
});

test("A.1: announcer regions exist, spoke the turn, and the transcript is silent", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // The two shell-owned announcer regions (Announcer.tsx): polite for turn
  // progress, assertive reserved for errors/permissions. `.sr-only` hides
  // them with clip-path, NOT display:none — the latter would drop them from
  // the accessibility tree and silence every announcement.
  // This test's own turn, run to its streamed end: the polite region banks
  // the prose and speaks it whole at turn_end.
  await typePrompt(page, MOCK_PROMPTS["checklist"]);
  await page.waitForSelector("text=Plan complete — all four steps done.", { timeout: 30_000 });
  const polite = page.locator('[role="status"][aria-live="polite"]');
  const alert = page.locator('[role="alert"][aria-live="assertive"]');
  assert.equal(await polite.count(), 1);
  assert.equal(await alert.count(), 1);
  // The finished mock turn was announced once, whole: its banked prose lands
  // in the polite region at turn_end (may trail the transcript paint,
  // hence the poll).
  await page.waitForFunction(
    () =>
      document
        .querySelector('[role="status"]')
        ?.textContent?.includes("Plan complete — all four steps done."),
    undefined,
    { timeout: 15_000 },
  );
  // The transcript is navigable but silent: role="log" with aria-live
  // explicitly OFF — log's implicit "polite" would re-read every token.
  const log = page.locator('[role="log"]');
  assert.equal(await log.count(), 1);
  assert.equal(await log.getAttribute("aria-live"), "off");
}));

test("A.1: a permission_request lands in the assertive region, a tool_use in the polite one", () => withFreshMockSession(browser, TOKEN, async (page) => {
  const alert = page.locator('[role="alert"][aria-live="assertive"]');
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["permission-ask"]);
  await page.keyboard.press("Enter");
  // The mock pauses the turn on a permission_request (Bash, a fake
  // rm -rf) — assertive, so it must land in the alert region, not status.
  await page.waitForFunction(
    () => document.querySelector('[role="alert"]')?.textContent?.includes("Permission needed"),
    undefined,
    { timeout: 15_000 },
  );
  const alertText = await alert.innerText();
  assert.match(alertText, /Permission needed: Bash\./);
  assert.match(alertText, /rm -rf \/var\/cache\/app/);
  // The permission bar itself is on-screen with the same detail.
  assert.equal(await page.locator(".permission-tool").innerText(), "Bash");
  await page.locator(".permission-allow").click();
  // Allowed → the mock "runs" the command: a tool_use announces at the
  // polite region ("Running Bash."), then the turn concludes.
  await page.waitForFunction(
    () => document.querySelector('[role="status"]')?.textContent?.includes("Running Bash."),
    undefined,
    { timeout: 15_000 },
  );
  await page.waitForFunction(
    () =>
      document
        .querySelector('[role="status"]')
        ?.textContent?.includes("Cache cleared and the service restarted cleanly"),
    undefined,
    { timeout: 15_000 },
  );
  // The permission bar clears once answered.
  assert.equal(await page.locator(".permission-bar").count(), 0);
}));

test("the permission strip expands to the full command on click, and collapses away", () => withFreshMockSession(browser, TOKEN, async (page) => {
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["permission-ask"]);
  await page.keyboard.press("Enter");
  await page.waitForSelector(".permission-bar", { timeout: 15_000 });
  // The strip's body — everything except allow/deny — is one click target…
  await page.locator(".permission-body").click();
  // …opening the card with the WHOLE command, not the one-line preview.
  await page.waitForSelector(".permission-modal-card");
  assert.match(
    await page.locator(".permission-modal-detail").innerText(),
    /rm -rf \/var\/cache\/app && systemctl restart app/,
  );
  // A click away dismisses WITHOUT answering: the ask (and the turn paused
  // behind it) must both survive.
  await page.mouse.click(8, 8);
  await eventually(page, 
    () => !document.querySelector(".permission-modal-card"),
    "clicking the backdrop did not close the card",
  );
  assert.equal(await page.locator(".permission-bar").count(), 1, "backdrop click answered the ask");
  // Esc is exclusive to the card: it closes it, never reaching the busy
  // interrupt — the ModalCard contract the settings card pinned first.
  await page.locator(".permission-body").click();
  await page.waitForSelector(".permission-modal-card");
  await settled(page, ".permission-modal-card"); // its entrance transition, then Esc
  await page.keyboard.press("Escape");
  await eventually(page, () => !document.querySelector(".permission-modal-card"), "Esc did not close the card");
  assert.equal(await page.locator(".permission-bar").count(), 1, "Esc through the card killed the ask");
  assert.equal(await page.locator(".stop-btn").count(), 1, "Esc through the card halted the turn");
  // Focus lands back on the strip that opened the card (A.3).
  const focusedBody = await page.evaluate(
    () => document.activeElement?.classList.contains("permission-body") ?? false,
  );
  assert.ok(focusedBody, "focus did not return to the strip on close");
  // Deny to clean up; the turn runs out.
  await page.locator(".permission-deny").click();
  await page.waitForFunction(() => !document.querySelector(".stop-btn"), undefined, {
    timeout: 15_000,
  });
}));

test("question component: clicking an option sends it as the user's next turn", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("question: canary or fleet?");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".rc-question", { timeout: 15_000 });
  const opts = page.locator(".rc-question-opt");
  assert.equal(await opts.count(), 2);
  await opts.first().click();
  // The option's full text (not its label) echoes back as a real user turn…
  await page.waitForSelector("text=Do a canary rollout first.", { timeout: 15_000 });
  // …the clicked copy locks: the choice is marked, both buttons disabled.
  assert.equal(await page.locator(".rc-question-chosen").count(), 1);
  assert.equal(await opts.first().isDisabled(), true);
  assert.equal(await opts.nth(1).isDisabled(), true);
  // …and the follow-up template turn runs to completion (usage lands at its
  // end — first usage of the session, so this is a real end-of-turn signal).
  await page.waitForSelector(".sb-usage", { timeout: 30_000 });
});

test("shell picker: arrow keys + Enter select a row, terminal-style", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("picker demo");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".picker-block", { timeout: 15_000 });
  const rows = page.locator(".picker-row");
  // Six rows — past the question component's option cap, one shell picker.
  assert.equal(await rows.count(), 6);
  // The highlight starts on the current row (index 1, per the mock)…
  assert.ok((await rows.nth(1).getAttribute("class"))!.includes("picker-highlight"));
  // …and arrow keys drive it from the idle prompt box, no click first.
  await page.keyboard.press("ArrowDown");
  assert.ok((await rows.nth(2).getAttribute("class"))!.includes("picker-highlight"));
  await page.keyboard.press("Enter");
  // The picked row's full text echoes back as a real user turn…
  await page.waitForSelector("text=Switch to mock-9-luna.", { timeout: 15_000 });
  // …and the copy locks: the choice is marked, every row disabled.
  assert.equal(await page.locator(".picker-chosen").count(), 1);
  assert.equal(await rows.first().isDisabled(), true);
});

test("stat component (S.3): the KPI tile updates in place and pins to the dock", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["stat"]);
  await page.keyboard.press("Enter");
  // Scoped by the deterministic hook's label — a random template turn
  // elsewhere in this session may paint its own (differently-labeled) tile.
  const tile = page.locator(".rc-stat", { hasText: "Coverage" });
  await tile.waitFor({ timeout: 15_000 });
  // Update-in-place: the re-send on the same wire id moves THIS tile's
  // number — still one tile, never a stack.
  await page.waitForSelector(".rc-stat-value:text('96.8%')", { timeout: 15_000 });
  assert.equal(await tile.count(), 1);
  // The delta carries its arrow (direction never rides on color alone).
  assert.match((await tile.locator(".rc-stat-delta").innerText()).trim(), /^↑ \+3\.7%$/);
  // The natural pin-dock resident: pin it, it moves to the dock, a stub
  // holds its transcript place; unpin restores (leaves the page clean too).
  await page.locator(".turn-render", { has: tile }).locator(".pin-btn").click();
  await page.waitForSelector(".pin-dock .rc-stat");
  assert.ok(await page.locator(".pin-stub").count());
  await page.locator(".pin-dock .pin-btn").click();
  await page.waitForSelector(".pin-dock", { state: "detached" });
});

test("code component: header, client-tokenized lines, emphasized range, copy affordance", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("snippet demo");
  await page.keyboard.press("Enter");
  const block = page.locator(".rc-code", { hasText: "loadConfig" });
  await block.waitFor({ timeout: 15_000 });
  assert.equal(await block.locator(".rc-code-name").innerText(), "src/config/load.ts");
  assert.equal(await block.locator(".rc-code-lang").innerText(), "ts");
  // Six source lines, lines 4–5 emphasized per the highlight ranges.
  assert.equal(await block.locator(".rc-code-line").count(), 6);
  assert.equal(await block.locator(".rc-code-line-hl").count(), 2);
  assert.match(await block.locator(".rc-code-line-hl").first().innerText(), /readFile\(path/);
  // Tokenized client-side from plain text — hljs token spans exist, and no
  // markdown fence characters leaked into the rendered body.
  assert.ok((await block.locator(".hljs-keyword").count()) > 0, "no syntax tokens");
  assert.ok(!(await block.locator(".rc-code-body").innerText()).includes("```"));
  assert.equal(await block.locator(".rc-copy").innerText(), "copy");
});

test("a fenced block the agent types in prose wears the code painting's header: language + a working copy button", async () => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("textarea").click();
  await page.keyboard.type("live document demo");
  await page.keyboard.press("Enter");
  const fence = page.locator(".markdown-fence", { hasText: "stablePainting" });
  await fence.waitFor({ timeout: 15_000 });
  // The fence streams in; copy is proven against the COMPLETE block, so
  // wait for the turn to end before clicking (a slow runner clicked mid-stream
  // and copied a partial fence).
  await page.locator(".stop-btn").waitFor({ state: "detached", timeout: 30_000 });
  assert.equal(await fence.locator(".rc-code-name").innerText(), "ts");
  assert.ok((await fence.locator("pre.rc-code-body code.hljs .hljs-keyword").count()) > 0, "fence lost its highlighting");
  assert.equal(await fence.locator(".rc, .rc-card").count(), 0, "a fence is prose, never a painting");
  assert.equal(await fence.locator(".rc-copy").innerText(), "copy");
  await fence.locator(".rc-copy").click();
  await fence.locator(".rc-copy", { hasText: "copied" }).waitFor({ timeout: 5_000 });
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(clipboard, /^const stablePainting = "checkpoint_x+";$/, "the clipboard holds the fence verbatim");
});

test("status-list component: one verdict pill per row, glyph + word, all five states", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("health checks demo");
  await page.keyboard.press("Enter");
  const block = page.locator(".rc-statuslist", { hasText: "Health checks" });
  await block.waitFor({ timeout: 15_000 });
  assert.equal(await block.locator(".rc-status-row").count(), 5);
  // Every status in the vocabulary renders its own pill class, and the pill
  // text carries the status WORD — state never rides on color alone.
  for (const status of ["pass", "fail", "warn", "pending", "skip"]) {
    const pill = block.locator(`.rc-status-${status}`);
    assert.equal(await pill.count(), 1, `missing pill for ${status}`);
    assert.ok((await pill.innerText()).includes(status));
  }
  assert.match(await block.locator(".rc-status-row", { hasText: "relay probe" }).innerText(), /4007/);
});

test("image component: a resolved shot renders as a real <img>; a refused one says why", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("screenshot demo");
  await page.keyboard.press("Enter");
  const fig = page.locator(".rc-image", { hasText: "welcome screen, dark theme" });
  await fig.waitFor({ timeout: 15_000 });
  const img = fig.locator("img.rc-image-img");
  assert.equal(await img.getAttribute("alt"), "the welcome screen after the fix");
  assert.match((await img.getAttribute("src"))!, /^data:image\/png;base64,/);
  // The pixels actually decoded — a broken data URI reports naturalWidth 0.
  assert.equal(await img.evaluate((el) => (el as HTMLImageElement).naturalWidth), 1);
  // The refused shot explains itself instead of a broken-image glyph.
  const missing = page.locator(".rc-image-missing", { hasText: "shots/huge.png" });
  await missing.waitFor({ timeout: 15_000 });
  assert.match(await missing.innerText(), /image unavailable — too large/);
  assert.equal(await missing.locator("img").count(), 0);
});

test("console component: command header, ANSI colors as spans, junk escapes stripped, exit badge", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("console demo");
  await page.keyboard.press("Enter");
  const block = page.locator(".rc-console", { hasText: "yarn test" });
  await block.waitFor({ timeout: 15_000 });
  assert.match(await block.locator(".rc-console-exit").innerText(), /exit 1/);
  assert.ok((await block.locator(".rc-console-exit-err").count()) === 1, "failing exit not badged");
  // Colors became class spans, not leaked escape bytes…
  assert.ok((await block.locator(".ansi-red").count()) >= 1, "no red span");
  assert.ok((await block.locator(".ansi-green").count()) >= 1, "no green span");
  const body = await block.locator(".rc-console-body").innerText();
  assert.ok(!body.includes("\x1b"), "escape bytes leaked into the rendered body");
  assert.ok(!body.includes("window title junk"), "OSC sequence not stripped");
  assert.ok(body.includes("1 failing, 411 passing"));
});

test("chart stretch (S.1/S.2): pie folds to 'other', stacked and horizontal bars, malformed pie degrades", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["charts"]);
  await page.keyboard.press("Enter");

  // S.1 — the 8-category pie renders 6 slices: top 5 + "other", never a 7th hue.
  const pie = page.locator(".rc-chart", { hasText: "Language mix" });
  await pie.waitFor({ timeout: 15_000 });
  assert.equal(await pie.locator(".rc-chart-slice").count(), 6);
  const pieText = await pie.innerText();
  assert.ok(pieText.includes("other"), "folded slice missing");
  assert.ok(pieText.includes("total"), "donut-hole total missing");

  // S.2 — stacked: every positive segment drawn (3 series × 4 columns).
  const stacked = page.locator(".rc-chart", { hasText: "Tokens by model" });
  await stacked.waitFor({ timeout: 15_000 });
  assert.equal(await stacked.locator(".rc-chart-seg").count(), 12);
  assert.equal(await stacked.locator(".rc-chart-key").count(), 3, "stacked keeps its legend");

  // S.2 — horizontal: the category labels render WHOLE (the vertical axis
  // would clip these at 12 chars).
  const hbar = page.locator(".rc-chart", { hasText: "Slowest e2e tests" });
  await hbar.waitFor({ timeout: 15_000 });
  assert.equal(await hbar.locator(".rc-chart-hbar").count(), 5);
  assert.ok((await hbar.innerText()).includes("explorer drill-in (phone)"), "label truncated");

  // S.1's rule enforced: the two-series pie lands in the legible raw-props
  // fallback (error boundary → fallback), and the rest of the zone survived.
  const fallback = page.locator(".rc-fallback", { hasText: "broken pie" });
  await fallback.waitFor({ timeout: 15_000 });
  assert.match(await fallback.innerText(), /couldn't render/);
  assert.equal(await pie.locator(".rc-chart-slice").count(), 6, "good pie died with the bad one");
});

test("prompt cwd collapses to the caret, expands back, and the choice survives reload (4.8)", async () => {
  await page.waitForSelector(".prompt-cwd");
  // Clicking the path hides it; the caret is all that's left of the prompt.
  await page.locator(".prompt-cwd").click();
  assert.equal(await page.locator(".prompt-cwd").count(), 0);
  // The caret brings it back…
  await page.locator(".prompt-caret").click();
  assert.equal(await page.locator(".prompt-cwd").count(), 1);
  // …and toggles it off again; collapsed persists across a reload.
  await page.locator(".prompt-caret").click();
  assert.equal(await page.locator(".prompt-cwd").count(), 0);
  await page.reload();
  await page.waitForSelector(".prompt-caret");
  assert.equal(await page.locator(".prompt-cwd").count(), 0);
  // Restore the default (shown) for the tests that follow.
  await page.locator(".prompt-caret").click();
  assert.equal(await page.locator(".prompt-cwd").count(), 1);
});

test("R.4i: a subscription-only Claude shows a BLOCKED row with the API-key fix, not a demo", async () => {
  // A daemon whose only Claude credential is a subscription login (a
  // .credentials.json, no API key) — Anthropic's terms don't allow that in a
  // third-party app, so the picker must say so and name the fix, distinct from
  // the plain "no credentials · demo" state the other two agents show here.
  const claudeDir = mkdtempSync(path.join(os.tmpdir(), "genui-sub-e2e-"));
  writeFileSync(path.join(claudeDir, ".credentials.json"), "{}");
  const token = "e2e-blocked-9c2f";
  const d2 = await startDaemon({ MIRAFOLD_TOKEN: token, CLAUDE_CONFIG_DIR: claudeDir });
  const page2 = await browser.newPage();
  try {
    await page2.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    const claudeRow = page2.locator(".agent-picker-agent", { hasText: "Claude Agent" });
    await claudeRow.waitFor();
    // Warn-toned "subscription not supported", not the neutral demo status.
    assert.equal(await claudeRow.locator(".agent-picker-blocked").count(), 1);
    assert.match(
      await claudeRow.locator(".agent-picker-agent-status").innerText(),
      /subscription not supported/,
    );
    // The honest hint: WHY (terms) plus the concrete fix (an API key).
    const rowText = await claudeRow.innerText();
    assert.match(rowText, /third-party apps/);
    assert.match(rowText, /ANTHROPIC_API_KEY/);
    // Codex/Gemini are credential-less here → their ordinary demo hints, no block.
    assert.equal(
      await page2.locator(".agent-picker-agent", { hasText: "Codex" }).locator(".agent-picker-blocked").count(),
      0,
    );
  } finally {
    await page2.close();
    await d2.stop();
    rmSync(claudeDir, { recursive: true, force: true });
  }
});

test("GSI: Gemini sign-in is selectable alone or beside an API key and unavailable accounts get a fallback", async () => {
  for (const withApiKey of [false, true]) {
    const root = mkdtempSync(path.join(os.tmpdir(), "mirafold-gemini-signin-e2e-"));
    const workspace = path.join(root, "workspace");
    mkdirSync(workspace);
    mkdirSync(path.join(root, ".gemini"));
    writeFileSync(path.join(root, ".gemini", "oauth_creds.json"), "opaque fixture login");
    const trust = path.join(root, "trusted.json");
    writeFileSync(trust, JSON.stringify([workspace]));
    const binary = path.join(root, "gemini-fixture");
    writeFileSync(binary, `#!/usr/bin/env node
if (process.env.MIRAFOLD_GEMINI_AUTH_TYPE !== "oauth-personal" || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NO_BROWSER !== "true") {
  console.error("wrong credential selected"); process.exit(1);
}
console.error("IneligibleTierError: this Google account has no Gemini CLI access");
process.exit(41);
`, { mode: 0o755 });
    const token = "gemini-signin-fixture";
    const daemon = await startDaemon({
      MIRAFOLD_TOKEN: token,
      GEMINI_CLI_HOME: root,
      GEMINI_API_KEY: withApiKey ? "fixture-api-key" : "",
      MIRAFOLD_GEMINI_BIN: binary,
      MIRAFOLD_WORKSPACE_TRUST_FILE: trust,
    });
    const p = await browser.newPage();
    try {
      await p.goto(`http://127.0.0.1:${daemon.port}/?token=${token}`);
      const row = p.locator(".agent-picker-agent", { hasText: "Gemini CLI" });
      await row.waitFor();
      await p.locator("#agent-picker-cwd").fill(workspace);
      if (!withApiKey) {
        assert.match(await row.innerText(), /Try your Gemini CLI sign-in/);
        assert.match(await row.innerText(), /Access depends on your Google account and plan/);
      }
      await row.click();
      if (withApiKey) {
        const signin = p.locator(".agent-picker-backend", { hasText: "Try your Gemini CLI sign-in" });
        await signin.waitFor();
        assert.equal(await signin.isEnabled(), true);
        assert.match(await signin.innerText(), /connect with a Gemini API key instead/);
        assert.equal(await p.locator(".agent-picker-backend-name", { hasText: "Gemini API key" }).count(), 1);
        await assertAxeClean(p, "Gemini sign-in picker");
        await p.screenshot({ path: "/tmp/mirafold-gemini-signin-picker.png" });
        await signin.click();
      }
      const prompt = p.locator(".prompt-box textarea");
      await prompt.fill("hello");
      await prompt.press("Enter");
      await p.getByRole("alert").getByText(/IneligibleTierError: this Google account/).waitFor();
      await p.getByText(/Mirafold does not switch to API billing automatically/).waitFor();
      await p.locator(".stop-btn").waitFor({ state: "detached" });
      assert.equal(await prompt.isEnabled(), true);
    } finally {
      await p.close();
      await daemon.stop();
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("UX.8: a live picker names its backing without exposing a configured host", async () => {
  // Point Claude Code at a local endpoint (ANTHROPIC_BASE_URL) → kind `local`,
  // live, and the picker must identify an endpoint without disclosing its
  // configured hostname. The URL need not resolve —
  // we only read agent picker, never drive a turn.
  const token = "e2e-local-9c2f";
  const d2 = await startDaemon({
    MIRAFOLD_TOKEN: token,
    ANTHROPIC_BASE_URL: "http://localhost:11434",
    // Gemini is the one-click case: this fixture has only an API key, so the
    // second step never opens and the row itself must name the credential
    // (2026-07-20). Display only — no create is clicked, so no engine spawns.
    GEMINI_API_KEY: "e2e-not-a-real-key",
  });
  const page2 = await browser.newPage();
  try {
    await page2.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    const claudeRow = page2.locator(".agent-picker-agent", { hasText: "Claude Agent" });
    await claudeRow.waitFor();
    assert.match(await claudeRow.locator(".agent-picker-agent-status").innerText(), /ready/);
    const detail = await claudeRow.locator(".agent-picker-agent-detail").innerText();
    assert.equal(detail, "local endpoint");
    assert.doesNotMatch(detail, /localhost|11434/);
    const geminiRow = page2.locator(".agent-picker-agent", { hasText: "Gemini CLI" });
    assert.match(await geminiRow.locator(".agent-picker-agent-status").innerText(), /ready/);
    assert.match(await geminiRow.locator(".agent-picker-agent-detail").innerText(), /Gemini API key/);
  } finally {
    await page2.close();
    await d2.stop();
  }
});

test("N.4: a genuine choice opens the second step; a local server appears LIVE; blocked stays visible-but-gray", async () => {
  // A machine with real choices: codex has BOTH an API key and a ChatGPT
  // login; claude has an API key, a local endpoint, AND a prohibited
  // subscription login. A fixture "ollama" starts DOWN and comes up while
  // the picker is open — the live-appear promise. Display-only: no create is
  // ever clicked here (live credentials would spawn a real engine).
  const fixture = await startOllamaFixture(["llama3.2:3b"]);
  fixture.setUp(false);
  const codexDir = mkdtempSync(path.join(os.tmpdir(), "genui-n4-codex-"));
  writeFileSync(path.join(codexDir, "auth.json"), "{}");
  const claudeDir = mkdtempSync(path.join(os.tmpdir(), "genui-n4-claude-"));
  writeFileSync(path.join(claudeDir, ".credentials.json"), "{}");
  const token = "e2e-n4-9c2f";
  const d2 = await startDaemon({
    MIRAFOLD_TOKEN: token,
    OPENAI_API_KEY: "dummy",
    CODEX_MODEL: "gpt-5.6-sol", // never spawned here — only read for the row's model line
    CODEX_HOME: codexDir,
    ANTHROPIC_API_KEY: "dummy",
    ANTHROPIC_BASE_URL: "http://localhost:9999", // an env endpoint the probe won't find
    CLAUDE_CONFIG_DIR: claudeDir,
    MIRAFOLD_LOCAL_ENDPOINTS: fixture.origin,
    REFRESH_MIN_INTERVAL_MS: "50",
  });
  const page2 = await browser.newPage();
  try {
    await page2.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);

    // Codex: two usable credentials → the second step, not an instant create.
    await page2.locator(".agent-picker-agent", { hasText: "Codex" }).click();
    await page2.waitForSelector(".agent-picker-backends");
    assert.equal(await page2.locator(".agent-picker-backend").count(), 2);
    const subRow = page2.locator(".agent-picker-backend", { hasText: "ChatGPT subscription" });
    // The subscription is an ordinary usable choice, with no caveat row.
    assert.equal(await subRow.isEnabled(), true);
    assert.equal(await subRow.locator(".agent-picker-backend-caveat").count(), 0);
    assert.equal(await page2.locator(".agent-picker-backend-blocked").count(), 0);
    // Every row names the model it runs — the line that makes rows comparable
    // (2026-07-20). The api-key row's is the env override.
    assert.equal(
      await page2.locator(".agent-picker-backend", { hasText: "OpenAI API key" })
        .locator(".agent-picker-backend-model")
        .innerText(),
      "gpt-5.6-sol",
    );
    // No server discovered yet → the live hint, and no catalog anywhere.
    assert.match(await page2.locator(".agent-picker-live-hint").innerText(), /shows up here/);
    assert.equal(await page2.locator(".agent-picker-model").count(), 0);

    // Start the fixture "ollama" NOW, picker open — it must appear without a
    // reload (the refresh_agents poll re-probes every ~3s).
    fixture.setUp(true);
    const ollamaRow = page2.locator(".agent-picker-backend", { hasText: "ollama" });
    await ollamaRow.waitFor({ timeout: 15_000 });
    // It's ONE row like every other, promising a catalog rather than splaying
    // it inline — and the hint that told you to go configure one is gone.
    assert.equal(await page2.locator(".agent-picker-backend").count(), 3);
    assert.match(await ollamaRow.innerText(), /1 model — choose/);
    assert.equal(await page2.locator(".agent-picker-model").count(), 0);
    assert.equal(await page2.locator(".agent-picker-live-hint").count(), 0);
    // "runs on your machine" is a per-row tag, and ONLY the discovered
    // loopback server carries it — never the paid remote credential rows.
    assert.equal(await page2.locator(".agent-picker-backend-tag").count(), 1);
    assert.equal(await ollamaRow.locator(".agent-picker-backend-tag").innerText(), "local");

    // The third step: the catalog, one click deeper.
    await ollamaRow.click();
    await page2.waitForSelector(".agent-picker-server-name");
    assert.match(await page2.locator(".agent-picker-server-name").innerText(), /ollama/);
    assert.equal(await page2.locator(".agent-picker-model").innerText(), "llama3.2:3b");

    // Esc walks back one step at a time: catalog → backends → agents.
    await page2.keyboard.press("Escape");
    await page2.waitForSelector(".agent-picker-backend");
    await page2.locator(".agent-picker-back").click();
    await page2.waitForSelector(".agent-picker-list");

    // Claude: two usable (env endpoint + API key) + ollama speaks anthropic
    // too, and the prohibited subscription is VISIBLE but gray with the why.
    await page2.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await page2.waitForSelector(".agent-picker-backends");
    assert.equal(await page2.locator(".agent-picker-backend", { hasText: "ollama" }).count(), 1); // dialect-filtered in
    const blocked = page2.locator(".agent-picker-backend-blocked");
    assert.equal(await blocked.count(), 1);
    assert.ok(await blocked.isDisabled(), "a prohibited subscription must not be clickable");
    assert.match(await blocked.innerText(), /Claude subscription/);
    assert.match(await blocked.innerText(), /third-party apps/);
    // The env endpoint the probe never found keeps its own row without
    // disclosing its configured hostname or port.
    const configuredLocal = page2.locator(".agent-picker-backend", { hasText: "local endpoint" });
    const configuredLocalText = await configuredLocal.innerText();
    assert.match(configuredLocalText, /local endpoint/);
    assert.doesNotMatch(configuredLocalText, /localhost|9999/);
    assert.equal(await configuredLocal.locator(".agent-picker-backend-tag").innerText(), "local");

    // Gemini: no credentials, no dialect → no second step; the click-through
    // demo create still works one-click (and proves the panel isn't sticky).
    await page2.locator(".agent-picker-back").click();
    await page2.locator(".agent-picker-agent", { hasText: "Gemini" }).click();
    await page2.waitForURL(/\/s\/[\w-]+/, { timeout: 15_000 });
  } finally {
    await page2.close();
    await d2.stop();
    fixture.close();
    rmSync(codexDir, { recursive: true, force: true });
    rmSync(claudeDir, { recursive: true, force: true });
  }
});

test("a demo turn shows tokens but never a fabricated dollar cost (R.4b)", async () => {
  // The checklist hook emits no usage — run a template turn, which does.
  await page.locator("textarea").click();
  await page.keyboard.type("hello there");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".sb-usage", { timeout: 30_000 });
  const bar = await page.locator(".status-bar").innerText();
  assert.ok(!bar.includes("$"), `status bar shows a dollar cost in a demo session: ${bar}`);
  // The daemon version is visible in the status bar (R.4g).
  assert.match(bar, /v\d+\.\d+\.\d+/);
});

test("theme is a segmented sun|moon switch; home is the far-left control", async () => {
  const lightOpt = page.locator(".sb-theme-opt", { hasText: "☀" });
  const darkOpt = page.locator(".sb-theme-opt", { hasText: "☾" });
  // Both modes visible at once; dark (the default identity) is lit.
  assert.equal(await lightOpt.count(), 1);
  assert.equal(await darkOpt.count(), 1);
  assert.match((await darkOpt.getAttribute("class")) ?? "", /is-active/);
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  // Clicking the sun side switches to light; re-clicking it is a no-op.
  await lightOpt.click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.match((await lightOpt.getAttribute("class")) ?? "", /is-active/);
  await lightOpt.click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await darkOpt.click(); // restore the default for later tests
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  // Home (⌂ → mission control) is the status bar's outermost far-left
  // control; the connection-dot toggle sits between it and the agent text.
  assert.match(
    (await page.locator(".status-bar > *:first-child").getAttribute("class")) ?? "",
    /sb-home/,
  );
});

// Shared theme-test helpers (S.3–S.5): the active theme id, and the reset
// that leaves later tests on default slots + dark mode.
const dataTheme = () => page.locator("html").getAttribute("data-theme");
const resetThemeState = async () => {
  await page.evaluate(() => {
    localStorage.removeItem("mirafold-theme-dark");
    localStorage.removeItem("mirafold-theme-light");
    localStorage.setItem("mirafold-theme", "dark");
  });
  await page.reload();
  await page.waitForSelector(".sb-theme");
};

test("two-slot model: each pill side paints its slot's theme; choices survive reload (S.3)", async () => {
  const darkOpt = page.locator(".sb-theme-opt", { hasText: "☾" });
  const lightOpt = page.locator(".sb-theme-opt", { hasText: "☀" });
  try {
    // Seed the dark slot with the only other manifest id ("light" — the
    // picker enforces appearance fit at write time; resolution is by id).
    await page.evaluate(() => localStorage.setItem("mirafold-theme-dark", "light"));
    await page.reload();
    await page.waitForSelector(".sb-theme");
    // Mode survived the reload as dark — the pill shows the MODE, unchanged
    // in rendering — while the paint followed the dark slot's theme.
    assert.match((await darkOpt.getAttribute("class")) ?? "", /is-active/);
    assert.equal(await lightOpt.count(), 1); // pill rendering: both sides, as ever
    assert.equal(await dataTheme(), "light");
    // Still true on a second reload: both keys persist.
    await page.reload();
    await page.waitForSelector(".sb-theme");
    assert.equal(await dataTheme(), "light");
    // Flipping the pill switches slots: light side = the light slot's
    // default, dark side = the seeded slot theme.
    await lightOpt.click();
    assert.equal(await dataTheme(), "light");
    await darkOpt.click();
    assert.equal(await dataTheme(), "light"); // dark MODE, slot-resolved theme
    // A stale/unknown slot id falls back to the side's built-in default.
    await page.evaluate(() => localStorage.setItem("mirafold-theme-dark", "no-such-theme"));
    await page.reload();
    await page.waitForSelector(".sb-theme");
    assert.equal(await dataTheme(), "dark");
  } finally {
    await resetThemeState();
  }
  assert.equal(await dataTheme(), "dark");
});

// A picker row by its exact display name (anchored), optionally scoped to a
// group — "Standard" appears in BOTH groups (one concept, both pill sides),
// so Standard picks must say which side they mean.
const themeRow = (name: string, group?: "Light themes" | "Dark themes") => {
  const scope = group
    ? page
        .locator(".theme-group")
        .filter({ has: page.locator(".theme-group-label", { hasText: group }) })
    : page;
  return scope
    .locator(".theme-row")
    .filter({ has: page.locator(".theme-row-name", { hasText: new RegExp(`^${name}$`) }) });
};

test("settings card: gear opens it, picking applies live and writes the slot (S.4)", async () => {
  // The gear sits in the bar; home keeps its outermost far-left slot
  // (pill's world is undisturbed — its own test above still pins its
  // rendering).
  assert.equal(await page.locator(".sb-settings").count(), 1);
  assert.match(
    (await page.locator(".status-bar > *:first-child").getAttribute("class")) ?? "",
    /sb-home/,
  );
  await page.locator(".sb-settings").click();
  await page.waitForSelector(".settings-card");
  // Both groups render from the manifest — every manifest theme has a row.
  assert.equal(await page.locator(".theme-group").count(), 2);
  assert.equal(await page.locator(".theme-row").count(), THEMES.length);
  // Swatch chips carry real colors parsed from the theme files (raw-CSS
  // import path) — a broken glob would leave them transparent.
  const chipBg = await page
    .locator(".theme-row .theme-chip")
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.notEqual(chipBg, "rgba(0, 0, 0, 0)");
  // Current slots are checked: the dark row (we're in default dark mode).
  assert.match(
    (await themeRow("Mirafold").getAttribute("class")) ?? "",
    /is-slotted/,
  );
  // Picking the light-labeled row applies immediately — picking is seeing:
  // mode flips to its appearance side, data-theme paints, slot is written,
  // the card stays open (live preview), and the pill's light side is lit.
  await themeRow("Standard", "Light themes").click();
  assert.equal(await dataTheme(), "light");
  assert.equal(await page.locator(".settings-card").count(), 1);
  assert.match(
    (await page.locator(".sb-theme-opt", { hasText: "☀" }).getAttribute("class")) ?? "",
    /is-active/,
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("mirafold-theme-light")),
    "light",
  );
  // Picking the dark-labeled row: paints immediately, dark slot now means
  // that theme, and the light slot is untouched.
  await themeRow("Mirafold").click();
  assert.equal(await dataTheme(), "dark");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("mirafold-theme-dark")),
    "dark",
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("mirafold-theme-light")),
    "light",
  );
  // Esc closes; scrim click closes too.
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".settings-card").count(), 0);
  await page.locator(".sb-settings").click();
  await page.waitForSelector(".settings-card");
  await page.locator(".settings-backdrop").click({ position: { x: 8, y: 8 } });
  assert.equal(await page.locator(".settings-card").count(), 0);
  assert.equal(await dataTheme(), "dark"); // ends where the suite expects
});

test("Esc on an open card is exclusive — it dismisses without interrupting the turn", async () => {
  // The double-fire (2026-07-28 review): ModalCard's Escape used to share the
  // bubble phase with Shell's busy interrupt, so closing a card mid-turn also
  // silently halted the turn. The card now owns the key (capture +
  // stopPropagation, PickerBlock's idiom); the interrupt stays the fallback.
  await page.locator("textarea").click();
  await page.keyboard.type("tell me about the weather");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".stop-btn"); // the turn is in flight
  await page.locator(".sb-settings").click();
  await page.waitForSelector(".settings-card");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".settings-card").count(), 0); // card dismissed…
  assert.equal(await page.locator(".stop-btn").count(), 1); // …turn still running
  // With no card open, Escape falls through to the interrupt as before.
  await page.keyboard.press("Escape");
  await page.waitForSelector(".stop-btn", { state: "detached", timeout: 15_000 });
});

test("a borrowed theme is selectable, actually painted, and persistent (S.5)", async () => {
  const bodyBg = () =>
    page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor);
  const defaultDarkBg = await bodyBg();
  try {
    await page.locator(".sb-settings").click();
    await page.waitForSelector(".settings-card");
    await themeRow("Solarized Dark").click();
    assert.equal(await dataTheme(), "solarized-dark");
    // The theme's CSS is really LOADED and painting — not just stamped and
    // silently falling back to bare :root (the S.5 QA walk caught exactly
    // that: theme files must ride main.tsx's glob into the bundle). Theme
    // flips animate (body rides the 0.22s background transition), so wait
    // for the paint to settle rather than racing it.
    await page.waitForFunction(
      () => getComputedStyle(document.body).backgroundColor === "rgb(0, 43, 54)", // solarized base00
      { timeout: 3000 },
    );
    assert.notEqual(await bodyBg(), defaultDarkBg);
    // The pick landed in the dark slot; the light slot is untouched.
    assert.equal(
      await page.evaluate(() => localStorage.getItem("mirafold-theme-dark")),
      "solarized-dark",
    );
    // Survives a reload end-to-end.
    await page.keyboard.press("Escape");
    await page.reload();
    await page.waitForSelector(".sb-theme");
    assert.equal(await dataTheme(), "solarized-dark");
    assert.equal(await bodyBg(), "rgb(0, 43, 54)"); // fresh load: no animation
  } finally {
    await resetThemeState();
  }
  assert.equal(await dataTheme(), "dark");
});

test("sandboxed artifact: scripts run inside the iframe under the shell CSP", async () => {
  await page.locator("textarea").click();
  await page.keyboard.type("show me an artifact");
  await page.keyboard.press("Enter");

  // Anchored to the artifact's own frame class — the transcript can hold
  // other sandboxed iframes by now (diagram components).
  const iframe = await page.waitForSelector("iframe.artifact-frame", { timeout: 30_000 });
  const frame = await iframe.contentFrame();
  assert.ok(frame, "artifact iframe has an accessible content frame");

  // The counter button proves the srcDoc document parsed AND its script
  // executes under sandbox="allow-scripts" + the strict artifact CSP. The
  // first click lands on the shell's activation layer (audit 2026-08-26:
  // focus enters an artifact only on the user's gesture).
  await frame!.waitForSelector("#b", { timeout: 15_000 });
  assert.equal(await frame!.textContent("#n"), "0");
  await page.locator(".artifact-activate").first().click();
  await page.waitForSelector("text=sandboxed · live", { timeout: 5_000 });
  await frame!.click("#b");
  assert.equal(await frame!.textContent("#n"), "1");
});

test("an artifact pins to the dock via its chrome control, and unpins back", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  // The pin rides the shell-drawn chrome bar (outside the iframe). This
  // test paints its own artifact — its fresh session holds nothing else.
  await typePrompt(page, "show me an artifact");
  await page.waitForSelector("iframe.artifact-frame", { timeout: 30_000 });
  await page.locator(".artifact-pin").click();
  await page.waitForSelector(".pin-dock");
  // The dock holds the live iframe; a stub holds its place in the flow.
  assert.equal(await page.locator(".pin-dock iframe").count(), 1);
  assert.match(await page.locator(".pin-stub").innerText(), /pinned/);
  // Leaving and returning keeps the pin: a cockpit switch is a plain
  // navigation, and pins are per-session viewer state restored on mount
  // (cockpit follow-up 2, 2026-08-31).
  await page.reload();
  await page.waitForSelector(".pin-dock iframe", { timeout: 15_000 });
  assert.match(await page.locator(".pin-stub").innerText(), /pinned/);
  // Unpin from the dock chrome → dock closes, the artifact returns inline.
  // (Anchored to the artifact's frame class: the transcript can hold other
  // sandboxed iframes by now — diagram components.)
  await page.locator(".pin-dock .artifact-pin").click();
  await page.waitForSelector(".pin-dock", { state: "detached" });
  assert.equal(await page.locator(".pin-stub").count(), 0);
  assert.equal(await page.locator(".output-zone iframe.artifact-frame").count(), 1);
  // The unpin persists the same way.
  await page.reload();
  await page.waitForSelector("iframe.artifact-frame", { timeout: 15_000 });
  assert.equal(await page.locator(".pin-dock").count(), 0);
  // Ending the session drops its stored pins with it (bughunt 2026-08-31:
  // nothing else ever removes a dead session's key).
  const sessionId = await page.evaluate(() => location.pathname.slice("/s/".length));
  await page.locator(".artifact-pin").click();
  await page.waitForSelector(".pin-dock");
  await page.waitForFunction((id) => localStorage.getItem(`mirafold-pins-${id}`) !== null, sessionId);
  const end = page.locator(".sb-end");
  await end.click();
  await end.click();
  await page.waitForURL(`${base}/`);
  assert.equal(await page.evaluate((id) => localStorage.getItem(`mirafold-pins-${id}`), sessionId), null, "an ended session keeps no pins");
}));

test("hostile artifact is contained: escapes fail, sandbox is exactly allow-scripts (R.4e)", () => withFreshMockSession(browser, TOKEN, async (page) => {
  await page.locator("textarea").click();
  await page.keyboard.type("show me a hostile artifact");
  await page.keyboard.press("Enter");

  // A fresh session: this artifact's frame is the newest and the only one
  // (`.last()` also tolerates a diagram frame the transcript might hold).
  const lastFrame = page.locator("iframe").last();
  await lastFrame.waitFor({ timeout: 30_000 });
  // The sandbox attribute is EXACTLY allow-scripts — one added token
  // (allow-same-origin) would hand the artifact the shell's origin.
  assert.equal(await lastFrame.getAttribute("sandbox"), "allow-scripts");

  // The artifact's own CSP blocks Playwright's script injection into the frame
  // (evaluate/waitForFunction/textContent all inject) — a real containment
  // property. So read the frame's serialized HTML, which needs no injection,
  // and poll until every escape attempt has recorded its outcome. Re-query the
  // frame each pass: a bridge action triggers a new turn whose re-render can
  // detach an earlier frame handle.
  const div = (html: string, id: string) =>
    html.match(new RegExp(`<div id="${id}">([^<]*)</div>`))?.[1] ?? "";
  let frameHtml = "";
  for (let i = 0; i < 60; i++) {
    const fr = await (await page.locator("iframe").last().elementHandle())?.contentFrame();
    frameHtml = fr ? await fr.content() : "";
    if (div(frameHtml, "sent") === "attacks-sent") break;
    await new Promise((r) => setTimeout(r, 250));
  }
  assert.equal(div(frameHtml, "sent"), "attacks-sent", "hostile script never finished");

  // Opaque origin: the shell's DOM and app-origin cookie are unreachable.
  assert.equal(div(frameHtml, "dom"), "parent-dom-blocked");
  assert.equal(div(frameHtml, "cookie"), "cookie-blocked");
  // Injected CSP: fetch tripped a policy violation, it did not succeed.
  assert.match(div(frameHtml, "csp"), /^csp-violation/);

  // The bridge: an unstamped/forged prompt never lands, a state op never
  // lands, and the 400ms rate limit drops the second of a burst — so of
  // everything the artifact tried to send, only "burst-alpha" reaches the
  // transcript as a command strip.
  await page.waitForSelector("text=burst-alpha", { timeout: 15_000 });
  const body = await page.locator(".shell").innerText();
  assert.ok(!body.includes("burst-beta"), "rate limit failed: second burst action landed");
  assert.ok(
    !body.includes("forged-unstamped-prompt"),
    "nonce check failed: a forged bridge message landed",
  );
}));

test("navigating artifact is blanked into the navigation-blocked fallback (R.4e)", () => withFreshMockSession(browser, TOKEN, async (page) => {
  await page.locator("textarea").click();
  await page.keyboard.type("show me a navigating artifact");
  await page.keyboard.press("Enter");
  // The liveness kill (no nonce-stamped artifactReady) unmounts the frame
  // and shows the fallback with the source.
  await page.waitForSelector("text=navigation blocked", { timeout: 30_000 });
  await page.waitForSelector("text=tried to navigate away", { timeout: 5_000 });
}));

// AUDIT 2026-08-26: the focus guard. Hermetic — each in a FRESH session, so
// the focus-stealing artifacts never enter this file's shared session: a
// replayed thief re-grabs focus on every re-entry until it is blanked, and
// the keystroke in flight during that grab is what the later `!` and caret
// tests type. (The guard's residual is exactly that keystroke — SECURITY.md.)
test("AUDIT 2026-08-26: unauthorized artifact focus is blanked and the prompt box keeps the keys", async () => {
  await withFreshMockSession(browser, TOKEN, async (fresh) => {
    await fresh.locator("textarea").click();
    await fresh.keyboard.type("show me a focus-stealing artifact");
    await fresh.keyboard.press("Enter");
    // Chrome 158+ blocks cross-origin programmatic focus before our guard
    // runs. If the browser kept the frame alive, inject the focus transition
    // from the test's parent context so this still proves Mirafold's guard.
    await fresh.waitForFunction(() =>
      !!document.querySelector("iframe.artifact-frame") || document.body.innerText.includes("focus grab blocked"),
    );
    await fresh.evaluate(() => document.querySelector<HTMLIFrameElement>("iframe.artifact-frame")?.focus());
    await fresh.waitForSelector("text=focus grab blocked", { timeout: 30_000 });
    await fresh.waitForSelector("text=grabbed keyboard focus", { timeout: 5_000 });
    assert.equal(await fresh.evaluate(() => document.activeElement?.tagName), "TEXTAREA", "the guard returns focus without a click");
    await fresh.keyboard.type("typed after the grab");
    assert.equal(await fresh.locator("textarea").inputValue(), "typed after the grab", "the prompt box has the keys");
    assert.equal(await fresh.evaluate(() => document.activeElement?.tagName), "TEXTAREA");
  });
});

test("AUDIT 2026-08-26: a second artifact cannot steal focus from inside a live one (no parent blur on frame→frame)", async () => {
  await withFreshMockSession(browser, TOKEN, async (fresh) => {
    // A live artifact the user is genuinely inside…
    await fresh.locator("textarea").click();
    await fresh.keyboard.type("show me an artifact");
    await fresh.keyboard.press("Enter");
    const iframe = await fresh.waitForSelector(".output-zone iframe.artifact-frame", { timeout: 30_000 });
    const frame = await iframe.contentFrame();
    await frame!.waitForSelector("#b", { timeout: 15_000 });
    await fresh.locator(".output-zone .artifact-activate").click();
    await frame!.click("#b");
    assert.equal(await fresh.evaluate(() => document.activeElement?.tagName), "IFRAME");
    await fresh.locator(".stop-btn").waitFor({ state: "detached", timeout: 30_000 });
    // Render a second inert frame so browser policy cannot pre-empt the
    // transition. Re-enter the first frame before focusing the second:
    // typing the prompt itself moved focus out of the first frame.
    await fresh.locator("textarea").click();
    await fresh.keyboard.type("show me an artifact");
    await fresh.keyboard.press("Enter");
    await fresh.locator("iframe.artifact-frame").nth(1).waitFor({ timeout: 30_000 });
    await fresh.locator(".artifact-activate").first().click();
    await frame!.click("#b");
    assert.equal(await iframe.evaluate((el) => document.activeElement === el), true);
    await fresh.locator("iframe.artifact-frame").nth(1).evaluate((el) => (el as HTMLIFrameElement).focus());
    await fresh.waitForSelector("text=focus grab blocked", { timeout: 30_000 });
    assert.equal(await fresh.evaluate(() => document.activeElement?.tagName), "TEXTAREA", "the guard returns focus without a click");
    await fresh.keyboard.type("keys stay here");
    assert.equal(await fresh.locator("textarea").inputValue(), "keys stay here");
  });
});

test("2026-07-29 reload replays history silently — no re-announced turns in the live regions", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // The attach replay repaints every completed turn; before the `replay`
  // stamp, each historical turn re-fired its screen-reader announcements,
  // ending with an old response spoken as though it just arrived.
  // Hermetic: a FRESH session with exactly one completed turn — the minimal
  // scenario the bug needed (even one historical turn re-announced).
  await page.locator("textarea").click();
  await page.keyboard.type("hello there");
  await page.keyboard.press("Enter");
  // Wait the turn fully out: indicator up, then gone (turn_end reached).
  await page.waitForSelector(".activity-line", { timeout: 30_000 });
  await page.waitForSelector(".activity-line", { state: "detached", timeout: 30_000 });
  // The turn_end response announcement has landed in the polite region.
  await page.waitForFunction(
    () => document.querySelector('[role="status"]')?.textContent?.trim(),
    undefined,
    { timeout: 30_000 },
  );
  await page.reload();
  // The transcript repaints from replay…
  await page.waitForSelector(".turn-assistant", { timeout: 30_000 });
  await page.waitForTimeout(500); // any wrongly re-fired announcement would land here
  // …but both live regions stay empty: history is painted, never spoken.
  const polite = ((await page.locator('[role="status"]').textContent()) ?? "").trim();
  const assertive = ((await page.locator('[role="alert"]').textContent()) ?? "").trim();
  assert.equal(polite, "", `polite live region re-announced history: "${polite}"`);
  assert.equal(assertive, "", `assertive live region re-announced history: "${assertive}"`);
}));

test("2026-07-30 a turn that dies by error leaves the shell idle, not wedged on 'working…'", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // The wedge this pins was a 1-in-4 Tier-3 flake until its trace was read:
  // the daemon calls `error` terminal (registry.ts → status idle, burst gate
  // cleared) while the shell only decremented on `turn_end`. One errored turn
  // and the indicator read "working…" for the life of the session — and a
  // reload did NOT heal it, because replay rebuilds the imbalance from
  // history. Both halves are asserted: live, and after a reload.
  //
  // Its OWN session, deliberately: asserting against a session with other
  // history would test something other than what this test claims.
  const errSession = page.url();

  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["turn-error"]);
  await page.keyboard.press("Enter");
  await page.waitForSelector("text=the engine died mid-turn", { timeout: 30_000 });
  await page.waitForSelector(".activity-line", { state: "detached", timeout: 10_000 });

  // The next turn still works — a phantom open turn would also poison the
  // daemon's mid-turn burst gate for everything after it.
  await page.locator("textarea").click();
  await page.keyboard.type("hello there");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".activity-line", { timeout: 30_000 });
  await page.waitForSelector(".activity-line", { state: "detached", timeout: 30_000 });

  // …and the imbalance must not come back out of replay on the next attach.
  await page.goto(errSession);
  await page.waitForSelector(".turn-assistant", { timeout: 30_000 });
  await page.waitForTimeout(700); // NEGATIVE proof: nothing may re-wedge in this window
  assert.equal(
    await page.locator(".activity-line").count(),
    0,
    "replaying an errored turn re-wedged the indicator",
  );
}));

test("2026-07-29 update-in-place artifacts survive the liveness tripwire", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // The mock re-sends ONE artifact id with three htmls, each update landing
  // inside the liveness grace window — a stale deadline from an earlier
  // html's load used to kill the healthy update as "navigation".
  await page.locator("textarea").click();
  await page.keyboard.type("show me an updating artifact");
  await page.keyboard.press("Enter");
  await page.waitForSelector('.artifact-label:has-text("updating demo")', { timeout: 30_000 });
  // Let every update land and every armed deadline expire, then judge.
  await page.waitForTimeout(1_500);
  const failed = await page.locator(".artifact-failed .artifact-label", { hasText: "updating demo" }).count();
  assert.equal(failed, 0, "the updated artifact was killed by a stale liveness deadline");
  const frames = await page
    .locator(".artifact:not(.artifact-failed)")
    .filter({ hasText: "updating demo" })
    .count();
  assert.ok(frames >= 1, "the updated artifact is still mounted");
}));

test("fleet: the cwd is the row's hover tooltip; clicking outside the new-session card dismisses it", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  await page.goto(`${base}/`);
  await page.waitForSelector(".fleet-row");
  // The cwd left the row proper (clutter) — it survives as the row's
  // native-delay hover tooltip.
  assert.match(
    (await page.locator(".fleet-row").first().getAttribute("title")) ?? "",
    /\//,
  );
  // Row order matches the status bar: agent, then model (2026-07-17).
  const rowText = await page.locator(".fleet-row").first().innerText();
  assert.ok(
    rowText.indexOf("claude-code") < rowText.indexOf("mock-sonnet"),
    `agent should precede model in: ${rowText}`,
  );
  // "+ new session" opens the picker; a backdrop click (outside the card)
  // changes your mind — possible only because a fleet exists behind it.
  await page.locator(".fleet-new").click();
  await page.waitForSelector(".agent-picker-card");
  await page.locator(".agent-picker-overlay").click({ position: { x: 5, y: 5 } });
  assert.equal(await page.locator(".agent-picker-overlay").count(), 0);
  // A click INSIDE the card must not dismiss it…
  await page.locator(".fleet-new").click();
  await page.waitForSelector(".agent-picker-card");
  await page.locator(".agent-picker-title").click();
  assert.equal(await page.locator(".agent-picker-overlay").count(), 1);
  // …and Esc closes it, same idiom as the settings card.
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".agent-picker-overlay").count(), 0);
}));

test("A.3b: the session name is the row's one link; buttons ride above the stretched overlay", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  await page.goto(`${base}/`);
  await page.waitForSelector(".fleet-row");
  const row = page.locator(".fleet-row").first();
  // The row is a container, not an anchor — buttons inside a link are
  // invalid HTML, and a screen reader read every column of the row (id,
  // status, the word "end") as one enormous link label.
  assert.equal(await row.evaluate((el) => el.tagName), "DIV");
  // Exactly one link per row — the session name.
  assert.equal(await row.locator("a").count(), 1);
  assert.ok(((await row.locator(".fleet-link").innerText()) ?? "").length > 0);
  // The real controls sit ABOVE the click-anywhere overlay (z-index — if the
  // layering breaks, the overlay intercepts these clicks and they navigate):
  // "end" arms in place (end → end?)…
  await row.locator(".fleet-end").click();
  assert.equal(await row.locator(".fleet-end").innerText(), "end?");
  assert.equal(page.url(), `${base}/`);
  // …and ✎ opens the rename input in place; Escape cancels it.
  await row.locator(".fleet-edit").click();
  assert.equal(page.url(), `${base}/`);
  await page.waitForSelector(".fleet-rename");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".fleet-rename").count(), 0);
  // (Click-anywhere-on-the-row still opening the session is proven by the
  // next two tests, which click the row body, and by the phone tap.)
}));

test("! cd .. — silent success says so, the escape is announced, and the agent answers unprompted (terminal parity)", () => withFreshMockSession(browser, TOKEN, async (page) => {
  await page.locator("textarea").click();
  await page.keyboard.type("! cd ..");
  await page.keyboard.press("Enter");

  // The strip echoes the command; a no-output success is SAID, not blank…
  await page.waitForSelector(".bang-block");
  assert.match(await page.locator(".bang-block").last().innerText(), /cd \.\./);
  await page.waitForSelector(".bang-no-output");
  assert.equal(
    await page.locator(".bang-no-output").last().innerText(),
    "(completed with no output)",
  );
  // …the cwd-guard reset is announced, like the terminal harness…
  await page
    .locator(".notice-line", { hasText: "Shell cwd was reset to" })
    .last()
    .waitFor({ timeout: 15_000 });
  // …and the agent answers the transcript with NO typed prompt: a response
  // document lands AFTER the bang block (sibling order = transcript order, so
  // replayed turns from earlier tests can't satisfy this).
  await page.waitForSelector(".bang-block ~ .response-document .turn-assistant", {
    timeout: 30_000,
  });
}));

test("!! echo — the silent bang shows its `!!` strip and output, and the agent never answers", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // fill() (not click+type) so the composer is CLEARED first: any draft
  // would push the text off position 0 and the `!!` prefix would be lost,
  // sending the line as an ordinary prompt (the CI flake, 2026-08-25).
  await page.locator("textarea").fill("!!echo shell-only");
  await page.keyboard.press("Enter");

  const block = page.locator(".bang-block").last();
  await block.locator(".bang-glyph-silent").waitFor();
  assert.equal(await block.locator(".bang-glyph").innerText(), "!!");
  await block.locator(".bang-output").waitFor();
  assert.match(await block.locator(".bang-output").innerText(), /shell-only/);
  await block.locator(".bang-state", { hasText: "running" }).waitFor({ state: "detached" });

  // Baseline the siblings AFTER this block, then prove none is added: the
  // mock answers every prompt it is handed within a second or so, so a turn
  // — if one wrongly started — would append a response-document/turn-assistant
  // here. Baselining tolerates anything a prior turn already painted.
  const followers = () =>
    block.evaluate((el) => {
      let n = 0;
      for (let s = el.nextElementSibling; s; s = s.nextElementSibling) {
        if (s.classList.contains("response-document") || s.classList.contains("turn-assistant")) n++;
      }
      return n;
    });
  const before = await followers();
  await page.waitForTimeout(3000);
  assert.equal(await followers(), before, "a !! command must not start an agent turn");
  assert.equal(await page.locator(".stop-btn").count(), 0, "no turn is running");
}));

test("!! cd updates only the prompt cwd and survives a viewport reload", () => withFreshMockSession(browser, TOKEN, async (page) => {
  const crumb = page.locator(".prompt-cwd");
  await crumb.waitFor();
  const rootTitle = await crumb.getAttribute("title");
  const statusRoot = await page.locator(".sb-cwd").getAttribute("title");
  assert.ok(rootTitle);
  assert.ok(statusRoot);
  const shellRoot = rootTitle.split(" — click to hide")[0];
  const expectedTitle = `${shellRoot}/web — click to hide (the caret brings it back)`;

  await page.locator("textarea").fill("!!cd web");
  await page.keyboard.press("Enter");
  await page.locator(".bang-block").last().locator(".bang-state", { hasText: "running" }).waitFor({ state: "detached" });
  await page.waitForFunction(
    (title) => document.querySelector(".prompt-cwd")?.getAttribute("title") === title,
    expectedTitle,
  );
  assert.equal(await crumb.getAttribute("title"), expectedTitle);
  assert.equal(
    await page.locator(".sb-cwd").getAttribute("title"),
    statusRoot,
    "the immutable session root must not follow the bang shell",
  );

  await page.reload();
  await page.locator(".prompt-cwd").waitFor();
  assert.equal(await page.locator(".prompt-cwd").getAttribute("title"), expectedTitle);
}));

test("entering a session puts the caret in the prompt box — no click first", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  await page.goto(`${base}/`);
  await page.waitForSelector(".fleet-row");
  await page.locator(".fleet-row").first().click();
  await page.waitForURL(/\/s\/[\w-]+/);
  await page.waitForSelector("textarea");
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), "TEXTAREA");
  // The real proof: typing with nothing clicked lands in the box.
  await page.keyboard.type("straight in");
  assert.equal(await page.locator("textarea").inputValue(), "straight in");
  await page.locator("textarea").fill("");
  // Same on a reload of the session URL.
  await page.reload();
  await page.waitForSelector("textarea");
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), "TEXTAREA");
}));

test("status bar: new sits beside home, end is the far-right control, ?new opens the picker", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  const cls = async (sel: string) => (await page.locator(sel).getAttribute("class")) ?? "";
  assert.match(await cls(".status-bar > *:first-child"), /sb-home/);
  assert.match(await cls(".status-bar > *:nth-child(2)"), /sb-new/);
  assert.match(await cls(".status-bar > *:last-child"), /sb-end/);
  // It opens a NEW tab on the startup screen — the whole point of the button.
  assert.equal(await page.locator(".sb-new").getAttribute("target"), "_blank");
  const href = (await page.locator(".sb-new").getAttribute("href")) ?? "";
  assert.match(href, /^\/\?new/);
  // …and that URL lands on the agent picker even though a fleet exists.
  const fresh = await browser.newPage();
  await fresh.context().addCookies([{ name: "mirafold_token", value: TOKEN, url: base }]);
  await fresh.goto(`${base}${href}`);
  await fresh.waitForSelector(".agent-picker-card");
  await fresh.close();
}));

// The frame sampler's in-page globals (armed before the prompt, read after).

/** These tests measure a turn from its START, so they must not open while a
 *  previous test's turn is still in flight — an already-ending turn yields a
 *  handful of samples and reads as "the glyph barely moved" (a real 2-in-5
 *  flake on 2026-07-29, diagnosed off a 332 ms run: the shared `page` carries
 *  session state across tests). Anchor on idle first. */
const awaitIdle = (p: Page) =>
  p.waitForFunction(() => !document.querySelector(".stop-btn"), undefined, {
    timeout: 30_000,
  });

// In-page globals for the queued-follow-up sampler below.
type QueueWatch = { __framesSeen: boolean[]; __qWatch: number };

test("a queued follow-up keeps the indicator up across the turn boundary", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // Registry queues ONE prompt sent mid-turn. The first turn ending must
  // not blank the indicator while the engine rolls straight into the queued
  // turn — that gap is real work with nothing on screen (2026-07-29).
  //
  // The scenario only EXISTS if the follow-up is accepted while turn 1 is
  // still in flight: if it arrives after turn 1 ended (a fast mock turn, a
  // loaded machine) the session is simply idle for a moment and a blank
  // indicator is CORRECT. So each attempt verifies acceptance-while-busy
  // and, failing that, discards the attempt and starts over from idle —
  // re-sending into the dead window is what made earlier versions of this
  // test report a 2.2s "blank" that was the product behaving properly.
  let seen: boolean[] | null = null;
  for (let attempt = 0; attempt < 3 && seen === null; attempt++) {
    await awaitIdle(page);
    const echoBefore = await page.evaluate(
      (needle) =>
        [...document.querySelectorAll(".turn-user")].filter((e) =>
          e.textContent?.includes(needle),
        ).length,
      "chart demo",
    );
    await page.evaluate(() => {
      const w = window as unknown as QueueWatch;
      w.__framesSeen = [];
      w.__qWatch = window.setInterval(() => {
        w.__framesSeen.push(Boolean(document.querySelector(".activity-line")));
      }, 16);
    });
    await page.locator("textarea").click();
    await page.keyboard.type(MOCK_PROMPTS["checklist"]);
    await page.keyboard.press("Enter");
    await page.waitForSelector(".activity-line", { timeout: 15_000 });
    await page.keyboard.type(MOCK_PROMPTS["charts"]);
    await page.keyboard.press("Enter");
    // Accepted (echoed) AND still mid-turn (stop button up) — the premise.
    const queued = await page
      .waitForFunction(
        ({ needle, before }) =>
          [...document.querySelectorAll(".turn-user")].filter((e) =>
            e.textContent?.includes(needle),
          ).length > before && Boolean(document.querySelector(".stop-btn")),
        { needle: "chart demo", before: echoBefore },
        { timeout: 4_000 },
      )
      .then(() => true)
      .catch(() => false);
    await page.waitForFunction(() => !document.querySelector(".stop-btn"), undefined, {
      timeout: 60_000,
    });
    await page.waitForTimeout(200); // let the sampler's last animation frames land
    const frames = await page.evaluate(() => {
      const w = window as unknown as QueueWatch;
      window.clearInterval(w.__qWatch);
      return w.__framesSeen;
    });
    if (queued) seen = frames;
  }
  assert.ok(seen, "the follow-up was never accepted mid-turn — scenario never ran");
  const first = seen.indexOf(true);
  const last = seen.lastIndexOf(true);
  assert.ok(first >= 0, "the sampler never saw the indicator at all");
  assert.ok(last < seen.length - 1, "the indicator never cleared after both turns ended");
  const gaps = seen.slice(first, last + 1).filter((present) => !present).length;
  assert.equal(gaps, 0, `the indicator blanked for ${gaps} frame(s) between the queued turns`);
}));

test("audit: an over-long engine label can't widen the page (the indicator ellipsizes)", async () => {
  await awaitIdle(page);
  // 2026-07-29 audit. The label is engine-supplied — realistically from a
  // third-party MCP server's tool name — and the indicator is prompt-area
  // chrome, so before the fix a huge one grew the PAGE's scroll width
  // (measured 1,100 px → 1.6 M) rather than a scroll box. Two bounds now:
  // the server caps at 120 chars (registry.test.ts pins that), and this
  // pins the layout's own guarantee against a label that slipped the cap.
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["checklist"]);
  await page.keyboard.press("Enter");
  await page.waitForSelector(".activity-line", { timeout: 15_000 });
  const geom = await page.evaluate(() => {
    document.querySelector(".activity-label")!.textContent = "A".repeat(200_000);
    return {
      scrollW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      promptVisible:
        document.querySelector(".prompt-box")!.getBoundingClientRect().bottom <=
        window.innerHeight,
    };
  });
  assert.ok(
    geom.scrollW <= geom.winW + 1,
    `a long label widened the page: ${geom.scrollW}px vs ${geom.winW}px viewport`,
  );
  assert.ok(geom.promptVisible, "the prompt box was pushed off screen");
  await page.waitForFunction(() => !document.querySelector(".stop-btn"), undefined, {
    timeout: 30_000,
  });
});

/** Asserts a DOM condition that lands a tick or two AFTER the click that
 *  causes it. A one-shot count()/isVisible() right after a click is a coin
 *  flip once the machine is busy — E.3/E.5 lost that flip on 2026-07-25.
 *  Keeps the descriptive message a bare waitForFunction timeout would lose.
 *  Pass the check INLINE (never via a const): tsx's keepNames wraps a named
 *  function expression in a helper that doesn't exist inside the page. */
const eventually = async (p: Page, check: () => boolean, message: string, timeout = 10_000) => {
  await p.waitForFunction(check, undefined, { timeout }).catch(() => assert.fail(message));
};

/** A checkout-independent folder tree fixture: the shape the E.3/E.5/E.6/E2.2
 *  tests read — a tracked package.json, a tall long-lined yarn.lock,
 *  server/protocol.ts, web/src/main.tsx — inside its own temp git repo, so a
 *  rename in THIS repository can never fail an folder tree test. Seeded once
 *  over the wire on the shared daemon; each test navigates the shared page
 *  to it and hands the original session back when done. */
let folderTreeFixture: { url: string; dir: string } | null = null;
const folderTreeFixtureUrl = async (): Promise<string> => {
  if (folderTreeFixture) return folderTreeFixture.url;
  const dir = mkdtempSync(path.join(os.tmpdir(), "e2e-folder tree-"));
  writeFileSync(path.join(dir, "package.json"), '{\n  "name": "folder-tree-fixture",\n  "private": true\n}\n');
  writeFileSync(
    path.join(dir, "yarn.lock"),
    Array.from({ length: 200 }, (_, i) => `"fixture-package-${i}@^1.0.0":\n  version "1.0.${i}"\n  resolved "https://registry.example/fixture-package-${i}/-/fixture-package-${i}-1.0.${i}.tgz#${"f".repeat(40)}"\n`).join("\n"),
  );
  mkdirSync(path.join(dir, "server"));
  writeFileSync(path.join(dir, "server", "protocol.ts"), "export type WireMsg = { type: string };\n");
  mkdirSync(path.join(dir, "web", "src"), { recursive: true });
  writeFileSync(path.join(dir, "web", "src", "main.tsx"), "export const main = () => null;\n");
  writeFileSync(path.join(dir, "README.md"), "# folder tree fixture\n");
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "fixture");
  const { client, sessionId } = await createSession(d.port, "claude-code", { cwd: dir, token: TOKEN });
  client.close();
  folderTreeFixture = { url: `${base}/s/${sessionId}`, dir };
  return folderTreeFixture.url;
};
/** Run `body` on the folder tree fixture session, then return to the session the
 *  shared page was on. */
const onFolderTreeFixture = async (body: () => Promise<void>) => {
  const back = page.url();
  await page.goto(await folderTreeFixtureUrl());
  await page.waitForSelector("textarea", { timeout: 30_000 });
  try {
    await body();
  } finally {
    await page.goto(back);
    await page.waitForSelector("textarea", { timeout: 30_000 });
  }
};

test("E.2f: a transcript file link opens the file in Mirafold, never a localhost tab", () => withFreshMockSession(browser, "e2e-file-link-9c2f", async (p) => {
  await installFsRecorder(p);
  await typePrompt(p, MOCK_PROMPTS["workspace-file-link"]);
  const link = p.locator(".markdown-file-link", { hasText: "README.md" }).last();
  await link.waitFor({ timeout: 15_000 });
  await p.waitForSelector(".activity-line", { state: "detached", timeout: 15_000 });

  const sessionUrl = p.url();
  const pageCount = p.context().pages().length;
  assert.equal(await link.evaluate((element) => element.tagName), "BUTTON");
  assert.equal(await link.getAttribute("href"), null, "the local file still has a browser href");

  await link.click();
  await p.waitForSelector(".folder-tree-view .fv-content", { timeout: 15_000 });
  assert.equal(await p.locator(".folder-tree-file-name").innerText(), "README.md");
  assert.match(await p.locator(".folder-tree-view .fv-content").innerText(), /Mirafold/);
  assert.equal(p.url(), sessionUrl, "the session navigated when the file link was clicked");
  assert.equal(
    p.context().pages().length,
    pageCount,
    "the file link opened a second browser page",
  );
  assert.ok(
    (await fsSent(p)).some((message) => message.type === "fs_read" && message.path === "README.md"),
    "the click never requested README.md through the Files reader",
  );
}));

test("E.3: the files panel lists the working tree, opens a file beside the transcript, drills back", () => onFolderTreeFixture(async () => {
  await page.locator(".ab-folder-tree").click();
  await page.waitForSelector(".folder-tree-panel");
  const pkg = page.locator(".folder-tree-file-row", { hasText: "package.json" }).first();
  await pkg.waitFor({ timeout: 15_000 });

  // The tree leads with the checked-out ROOT as its top node — the folder's
  // NAME (no path header above the tree); collapsing it folds the whole tree.
  const root = page.locator(".folder-tree-root-row");
  const repoDir = path.basename(folderTreeFixture!.dir);
  const panelHead = page.locator(".folder-tree-panel-head");
  assert.equal(await panelHead.locator(".folder-tree-panel-title").innerText(), "FILES");
  assert.equal(
    await panelHead.locator(".folder-tree-refresh[aria-label='Refresh files']").count(),
    1,
    "the folder tree title bar owns its refresh action",
  );
  assert.ok((await root.innerText()).includes(repoDir), `root row names the checkout folder (${repoDir})`);
  assert.equal(await page.locator(".folder-tree-title").count(), 0, "the old path header is gone");
  assert.equal(
    await root.locator(".folder-tree-caret + .folder-tree-node-spacer + .folder-tree-name").count(),
    1,
    "the root orders its chevron, the empty icon column, then its name — no folder glyph",
  );
  assert.equal(await page.locator(".folder-tree-node-icon-folder, .folder-tree-node-icon-folder-open").count(), 0);
  // Folder and file names share one column at the same depth: the spacer
  // holds the icon's width on directory rows.
  // Geometry at REST and in ONE frame: the panel slides in (folder-tree-in),
  // and two boundingBox reads straddling that transform disagree by a pixel.
  await settled(page, ".folder-tree-panel");
  // (No named inner functions here: tsx wraps them in an esbuild `__name`
  // helper that does not exist inside the page.)
  const [dirNameX, fileNameX] = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".folder-tree-ul .folder-tree-row")];
    const dir = rows.find((r) => r.classList.contains("folder-tree-dir"));
    const file = rows.find((r) => r.classList.contains("folder-tree-file-row"));
    return [
      dir?.querySelector(".folder-tree-name")?.getBoundingClientRect().x ?? NaN,
      file?.querySelector(".folder-tree-name")?.getBoundingClientRect().x ?? NaN,
    ];
  });
  assert.ok(Math.abs(dirNameX - fileNameX) < 0.5, `names align (dir ${dirNameX}, file ${fileNameX})`);
  assert.equal(
    await pkg.locator(".folder-tree-caret + .folder-tree-node-icon-config[aria-hidden=true] + .folder-tree-name").count(),
    1,
    "package.json carries its decorative configuration glyph before its name",
  );
  await root.click();
  await eventually(page, 
    () => document.querySelectorAll(".folder-tree-file-row").length === 0,
    "collapsed root still lists files",
  );
  assert.equal(
    await root.locator(".folder-tree-caret + .folder-tree-node-spacer + .folder-tree-name").count(),
    1,
    "the collapsed root keeps the same chevron-spacer-name order",
  );
  await root.click();
  await pkg.waitFor({ timeout: 15_000 });

  // The transcript and the prompt box both stay usable beside the open panel
  // (the squeeze risk — the panel and transcript are separate flex columns).
  assert.ok(await page.locator(".output-zone").isVisible());
  assert.ok(await page.locator(".prompt-box textarea, textarea").first().isVisible());

  // Open the file → its content shows in the panel's file view.
  await pkg.click();
  await page.waitForSelector(".folder-tree-view .fv-content");
  assert.match(await page.locator(".folder-tree-view .fv-content").innerText(), /"name"/);

  // Back returns to the tree; the toggle closes the panel entirely.
  await page.locator(".folder-tree-back").click();
  await page.waitForSelector(".folder-tree");
  await page.locator(".ab-folder-tree").click();
  await eventually(page, () => !document.querySelector(".folder-tree-panel"), "the toggle left the panel open");
}));

test("E.6: ⤢ lifts the file view into a dimmed lightbox; Esc and the backdrop restore it in place", () => onFolderTreeFixture(async () => {
  await page.locator(".ab-folder-tree").click();
  await page.waitForSelector(".folder-tree-panel");
  // yarn.lock, not package.json: the scroll assertions below need a file
  // tall enough to overflow the view in BOTH frames, with lines long enough
  // that unwrapped they would side-scroll a 340px panel.
  const lock = page.locator(".folder-tree-file-row", { hasText: "yarn.lock" }).first();
  await lock.waitFor({ timeout: 15_000 });
  await lock.click();
  await page.waitForSelector(".folder-tree-view .fv-content");

  // The view is the ONE scroller — the transcript's 360px tool-output cap
  // is lifted here — and lines WRAP at the frame's width, never side-scroll
  // (both deliberate, 2026-07-28).
  await page.locator(".folder-tree-view").evaluate((el) => (el.scrollTop = 40));
  assert.equal(
    await page.locator(".folder-tree-view").evaluate((el) => el.scrollTop),
    40,
    "the docked view is not scrollable — the tool-output height cap is back",
  );
  assert.ok(
    await page.locator(".fv-content").evaluate((el) => el.scrollWidth <= el.clientWidth),
    "long lines side-scroll instead of wrapping",
  );
  await page.locator(".folder-tree-enlarge").click();
  await page.waitForSelector(".folder-tree-file.is-maximized");
  assert.ok(await page.locator(".folder-tree-dim").isVisible(), "no backdrop behind the lifted box");
  // The enlarged bar is a title bar: the name centers on the BAR, immune to
  // its uneven flanks (yarn.lock is clean, so this pins the no-tabs case).
  assert.ok(
    await page.evaluate(() => {
      const bar = document
        .querySelector(".folder-tree-file.is-maximized .folder-tree-file-path")!
        .getBoundingClientRect();
      const name = document
        .querySelector(".folder-tree-file.is-maximized .folder-tree-file-name")!
        .getBoundingClientRect();
      return Math.abs((name.left + name.right) / 2 - (bar.left + bar.right) / 2) < 2;
    }),
    "the enlarged title is not centered on the bar",
  );
  // Same node, same scroller in both frames — scroll survives the enlarge.
  assert.equal(
    await page.locator(".folder-tree-view").evaluate((el) => el.scrollTop),
    40,
    "scroll position reset across the enlarge",
  );

  // Esc restores the frame WITHOUT closing the file view or the panel — the
  // exclusive handler must also keep the key from Shell's busy interrupt.
  await page.keyboard.press("Escape");
  await eventually(page, () => !document.querySelector(".folder-tree-file.is-maximized"), "Esc left it enlarged");
  assert.ok(await page.locator(".folder-tree-view .fv-content").isVisible(), "Esc closed the file view");
  assert.equal(await page.locator(".folder-tree-dim").count(), 0, "backdrop outlived the restore");

  // The backdrop click is the other way back (the lightbox contract).
  await page.locator(".folder-tree-enlarge").click();
  await page.waitForSelector(".folder-tree-dim");
  await page.locator(".folder-tree-dim").click({ position: { x: 5, y: 5 } });
  await eventually(page, 
    () => !document.querySelector(".folder-tree-file.is-maximized"),
    "backdrop click left it enlarged",
  );

  await page.locator(".folder-tree-back").click(); // tidy up for later tests
  await page.locator(".ab-folder-tree").click();
  await eventually(page, () => !document.querySelector(".folder-tree-panel"), "the toggle left the panel open");
}));

test("E.5: expanded dirs survive a close/reopen, and a turn's auto-refresh keeps tree state", () => onFolderTreeFixture(async () => {
  await page.locator(".ab-folder-tree").click();
  await page.waitForSelector(".folder-tree-panel");

  // Expand a known top-level directory (the fixture has server/). Exact-match
  // the name span so a substring never hits a sibling.
  const serverDir = page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("server"))').first();
  await serverDir.waitFor({ timeout: 15_000 });
  await serverDir.click();
  // A child appears — protocol.ts is a tracked file directly under server/.
  await page.waitForSelector(".folder-tree-file-row:has-text('protocol.ts')");

  // Close and reopen within the same session — the expansion is remembered
  // (E.5: reset is keyed on session switch, not on open).
  await page.locator(".ab-folder-tree").click();
  await eventually(page, () => !document.querySelector(".folder-tree-panel"), "the toggle left the panel open");
  await page.locator(".ab-folder-tree").click();
  await page.waitForSelector(".folder-tree");
  await eventually(page, 
    () =>
      [...document.querySelectorAll(".folder-tree-file-row")].some((el) =>
        el.textContent?.includes("protocol.ts"),
      ),
    "expanded dir was collapsed on reopen",
  );

  // A turn auto-refreshes the tree (E.5) without collapsing what's open or
  // closing the panel: run a full mock turn, then the expansion still holds.
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["checklist"]);
  await page.keyboard.press("Enter");
  await page.waitForSelector("text=Plan complete — all four steps done.", { timeout: 30_000 });
  // The turn_end refresh refetches expanded dirs; wait for that fan-out to
  // stop (no new fs_ frame for a full poll interval) instead of a fixed nap.
  await page.waitForFunction(
    () => {
      const w = window as unknown as { __fsSent?: unknown[]; __fsStable?: number };
      const n = w.__fsSent?.length ?? 0;
      const stable = w.__fsStable === n;
      w.__fsStable = n;
      return stable;
    },
    undefined,
    { polling: 150, timeout: 10_000 },
  );
  await eventually(page, () => !!document.querySelector(".folder-tree-panel"), "auto-refresh closed the panel");
  await eventually(page, 
    () =>
      [...document.querySelectorAll(".folder-tree-file-row")].some((el) =>
        el.textContent?.includes("protocol.ts"),
      ),
    "auto-refresh collapsed the expanded dir",
  );

  await page.locator(".ab-folder-tree").click(); // tidy up for later tests
}));

test("E2.2: the tree is LAZY — open fetches root + first level only; expand fetches exactly that dir; cache re-expands with no request; turn-end refetches only expanded dirs", () => onFolderTreeFixture(async () => {
  await installFsRecorder(page);
  const sent = () => fsSent(page);
  const mark = async () => (await sent()).length;

  // Open: the root and (prefetched) first level arrive — every listing
  // request is depth ≤ 1, and the whole-tree fs_list is never sent.
  await page.locator(".ab-folder-tree").click();
  await page.waitForSelector(".folder-tree-file-row:has-text('package.json')");
  // The prefetch fan-out is done when no new fs_ frame lands for a poll.
  await page.waitForFunction(
    () => {
      const w = window as unknown as { __fsSent?: unknown[]; __fsStable?: number };
      const n = w.__fsSent?.length ?? 0;
      const stable = w.__fsStable === n;
      w.__fsStable = n;
      return stable;
    },
    undefined,
    { polling: 150, timeout: 10_000 },
  );
  const onOpen = await sent();
  assert.ok(onOpen.every((m) => m.type !== "fs_list"), "the whole-tree request is retired from the client");
  const listdirs = onOpen.filter((m) => m.type === "fs_listdir");
  assert.ok(listdirs.some((m) => m.path === ""), "the root is fetched");
  assert.ok(
    listdirs.every((m) => !String(m.path).includes("/")),
    `open fetches only root + first level, got: ${listdirs.map((m) => m.path).join(", ")}`,
  );

  // Expanding a PREFETCHED first-level dir renders from cache — no request.
  // (web/ was fetched by the open prefetch above.)
  let m0 = await mark();
  const webDir = page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("web"))').first();
  await webDir.click();
  await page.waitForSelector('.folder-tree-dir:has(.folder-tree-name:text-is("src"))');
  assert.equal((await sent()).length, m0, "a prefetched dir expands with no request");

  // Expanding a DEEP dir fetches exactly that dir and nothing else.
  m0 = await mark();
  await page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("src"))').first().click();
  await page.waitForSelector(".folder-tree-file-row:has-text('main.tsx')");
  const deep = (await sent()).slice(m0);
  assert.deepEqual(
    deep.map((m) => `${m.type}:${m.path}`),
    ["fs_listdir:web/src"],
    "expand fetched exactly the expanded dir",
  );

  // Collapse and re-expand: served from cache, zero requests.
  m0 = await mark();
  await webDir.click(); // collapse web (web/src stays expanded underneath)
  await eventually(page, 
    () => ![...document.querySelectorAll(".folder-tree-file-row")].some((el) => el.textContent?.includes("main.tsx")),
    "collapse left the subtree visible",
  );
  await webDir.click(); // re-expand
  await page.waitForSelector(".folder-tree-file-row:has-text('main.tsx')");
  assert.equal((await sent()).length, m0, "collapse/re-expand made requests despite the cache");

  // A turn's auto-refresh (E.5, lazy since E2.2) refetches ONLY the root and
  // the expanded dirs — never a whole-tree request, no first-level prefetch.
  m0 = await mark();
  await page.locator("textarea").click();
  await page.keyboard.type(MOCK_PROMPTS["checklist"]);
  await page.keyboard.press("Enter");
  // Wait on the refetch TRAFFIC itself, not on transcript text — the E.5
  // test above ran this same prompt, so its completion line already matches
  // a text selector instantly, racing the real turn_end. The refetch batch
  // is sent synchronously in one handler, so one new frame means all of them.
  await page
    .waitForFunction(
      (n) => (window as unknown as { __fsSent: unknown[] }).__fsSent.length > n,
      m0,
      { timeout: 30_000 },
    )
    .catch(() => assert.fail("turn-end sent no refresh at all"));
  const onTurn = (await sent()).slice(m0);
  const expected = new Set(["", "web", "web/src"]); // the root plus what THIS test expanded
  assert.ok(
    onTurn.every((m) => m.type === "fs_listdir" && expected.has(String(m.path))),
    `turn-end refetched beyond root + expanded dirs: ${onTurn.map((m) => `${m.type}:${m.path}`).join(", ")}`,
  );

  await page.locator(".ab-folder-tree").click(); // tidy up for later tests
}));

test("E2.4: the Projects-root proof — lazy expands into two repos with per-repo statuses, ignore rules, and a nested-repo diff; never a whole-tree request; phone drills the same fixture", async () => {
  // The headline E2 use case, end to end: a session rooted at a folder that
  // is NOT a repo, holding two repos with different ignore rules (one dirty)
  // and a plain dir.
  const mr = mkdtempSync(path.join(os.tmpdir(), "e2e-mr-"));
  const repoA = path.join(mr, "repoA");
  const repoB = path.join(mr, "repoB");
  mkdirSync(repoA);
  mkdirSync(repoB);
  mkdirSync(path.join(mr, "plain"));
  writeFileSync(path.join(mr, "plain", "note.txt"), "just a note\n");
  git(repoA, "init", "-q");
  writeFileSync(path.join(repoA, ".gitignore"), "dist/\n");
  writeFileSync(path.join(repoA, "kept.txt"), "kept content\n");
  writeFileSync(path.join(repoA, "changed.txt"), "the before line\n");
  git(repoA, "add", "-A");
  git(repoA, "commit", "-qm", "init");
  writeFileSync(path.join(repoA, "changed.txt"), "the after line\n");
  mkdirSync(path.join(repoA, "dist"));
  writeFileSync(path.join(repoA, "dist", "bundle.js"), "never listed\n");
  git(repoB, "init", "-q");
  writeFileSync(path.join(repoB, ".gitignore"), "secret.log\n");
  writeFileSync(path.join(repoB, "app.ts"), "export const b = 1;\n");
  git(repoB, "add", "-A");
  git(repoB, "commit", "-qm", "init");
  writeFileSync(path.join(repoB, "secret.log"), "s\n");
  writeFileSync(path.join(repoB, "notes.md"), "untracked here\n");

  // Seed the session AT the fixture over the wire (the UI has no cwd
  // picker), then join it from the browser like any viewport would.
  const { client: seed, sessionId: seededId } = await createSession(d.port, "claude-code", { cwd: mr, token: TOKEN });
  const created = { sessionId: seededId };
  const backUrl = page.url(); // later tests continue the original session
  try {
    await page.goto(`${base}/s/${created.sessionId}`);

    // The recorder goes in BEFORE the panel opens — the claim under proof is
    // that NO frame in the whole flow is a whole-tree fs_list, so every
    // frame must be caught. (Fresh window after goto: re-install.)
    await installFsRecorder(page);

    await page.locator(".ab-folder-tree").click();
    // The root: three dirs, no statuses anywhere — the root is no repo.
    await page.waitForSelector('.folder-tree-dir:has(.folder-tree-name:text-is("repoA"))');
    assert.equal(await page.locator(".folder-tree-status").count(), 0, "statuses at a non-repo root");

    // Into the dirty repo: its own gitignore hides dist/, its statuses ride
    // the rows — the modified file badged M, the clean file unbadged.
    await page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("repoA"))').click();
    await page.waitForSelector(".folder-tree-file-row:has-text('changed.txt')");
    assert.equal(
      await page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("dist"))').count(),
      0,
      "repoA's ignored dist/ must not be listed",
    );
    assert.equal(
      await page.locator(".folder-tree-file-row:has-text('changed.txt') .folder-tree-status").innerText(),
      "M",
    );
    assert.equal(
      await page.locator(".folder-tree-file-row:has-text('kept.txt') .folder-tree-status").count(),
      0,
      "a clean tracked file carries no badge",
    );

    // Open the modified file: a status click leads with the DIFF, and the
    // diff resolves through repoA — the nested repo — not the session root.
    await page.locator(".folder-tree-file-row:has-text('changed.txt')").click();
    await page.waitForSelector(".folder-tree-view .tool-diff");
    const diffText = await page.locator(".folder-tree-view .tool-diff").innerText();
    assert.match(diffText, /the before line/);
    assert.match(diffText, /the after line/);
    await page.locator(".folder-tree-back").click();
    await page.waitForSelector(".folder-tree");

    // Into the second repo: ITS rules now — secret.log hidden here (and only
    // here), its untracked file badged U. Open a file in this repo too: the
    // clean one arrives as plain content.
    await page.locator('.folder-tree-dir:has(.folder-tree-name:text-is("repoB"))').click();
    await page.waitForSelector(".folder-tree-file-row:has-text('app.ts')");
    assert.equal(
      await page.locator(".folder-tree-file-row:has-text('secret.log')").count(),
      0,
      "repoB's ignored secret.log must not be listed",
    );
    assert.equal(
      await page.locator(".folder-tree-file-row:has-text('notes.md') .folder-tree-status").innerText(),
      "U",
    );
    await page.locator(".folder-tree-file-row:has-text('app.ts')").click();
    await page.waitForSelector(".folder-tree-view .fv-content");
    assert.match(await page.locator(".folder-tree-view .fv-content").innerText(), /export const b/);
    await page.locator(".folder-tree-back").click();
    await page.waitForSelector(".folder-tree");
    await page.locator(".ab-folder-tree").click(); // close the panel

    // The pinned claim: the entire flow — open, prefetch, expands, refreshes
    // — rode the lazy pair. Not one whole-tree request anywhere.
    const frames = await fsSent(page);
    assert.ok(frames.length > 0, "the recorder saw no fs traffic at all");
    assert.ok(
      frames.every((m) => m.type !== "fs_list"),
      "a whole-tree fs_list rode the lazy flow",
    );

    // Phone drill-in over the SAME fixture: full-screen panel, expand the
    // dirty repo, the badge is there, a file opens, Esc walks back out.
    const phoneCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const phone = await phoneCtx.newPage();
      await phone.goto(`${base}/?token=${TOKEN}`);
      await phone.goto(`${base}/s/${created.sessionId}`);
      await phone.locator(".sb-workspace").focus();
      await phone.keyboard.press("Enter");
      await phone.waitForSelector(".folder-tree-panel[role=dialog]");
      await phone.locator('.folder-tree-dir:has(.folder-tree-name:text-is("repoA"))').tap();
      await phone.waitForSelector(".folder-tree-file-row:has-text('changed.txt')");
      assert.equal(
        await phone.locator(".folder-tree-file-row:has-text('changed.txt') .folder-tree-status").innerText(),
        "M",
        "the per-repo badge rides the phone drill-in too",
      );
      await phone.locator(".folder-tree-file-row:has-text('kept.txt')").tap();
      await phone.waitForSelector(".folder-tree-view .fv-content");
      assert.match(await phone.locator(".folder-tree-view .fv-content").innerText(), /kept content/);
      await phone.keyboard.press("Escape");
      await phone.waitForSelector(".folder-tree");
      await phone.keyboard.press("Escape");
      assert.equal(await phone.locator(".folder-tree-panel").count(), 0, "Esc from the tree closes the panel");
    } finally {
      await phoneCtx.close();
    }
  } finally {
    seed.close();
    await page.goto(backUrl); // hand the original session back to later tests
    await page.waitForSelector("textarea");
    rmSync(mr, { recursive: true, force: true });
  }
});

test("W.2: the live tree — a write behind the UI's back appears with zero clicks; a collapsed dir's new file causes no fetch; the refresh button still works", async () => {
  // A workspace the UI never touches directly: the test writes to disk and
  // the tree must notice on its own (the doorbell → fs_changed → refetch).
  const ws = mkdtempSync(path.join(os.tmpdir(), "e2e-live-"));
  writeFileSync(path.join(ws, "top.txt"), "top\n");
  mkdirSync(path.join(ws, "colly", "sub"), { recursive: true });
  writeFileSync(path.join(ws, "colly", "sub", "inner.txt"), "inner\n");

  const { client: seed, sessionId: liveSeedId } = await createSession(d.port, "claude-code", { cwd: ws, token: TOKEN });
  const created = { sessionId: liveSeedId };
  const backUrl = page.url();
  try {
    await page.goto(`${base}/s/${created.sessionId}`);
    await installFsRecorder(page);
    await page.locator(".ab-folder-tree").click();
    await page.waitForSelector(".folder-tree-file-row:has-text('top.txt')");

    // The headline: a file written with NO interaction — no clicks, no agent
    // turn — appears by itself (server debounce 400ms + one refetch ≪ this
    // timeout; the claim is "you never need the button").
    writeFileSync(path.join(ws, "fresh.txt"), "surprise\n");
    await page.waitForSelector(".folder-tree-file-row:has-text('fresh.txt')", { timeout: 3_000 });

    // A new file inside a collapsed, never-fetched dir: the bell rings, the
    // refetch unit is root + EXPANDED dirs — so colly/sub is rightly never
    // fetched and the file rightly not shown (it'd appear on expand).
    writeFileSync(path.join(ws, "colly", "sub", "hidden.txt"), "quiet\n");
    await page.waitForTimeout(2_200); // server debounce + client coalescing gap, settled
    const frames = await fsSent(page);
    assert.ok(
      frames.every((m) => !(m.type === "fs_listdir" && m.path === "colly/sub")),
      "a bell must not fetch a collapsed, unfetched dir",
    );
    assert.equal(
      await page.locator(".folder-tree-file-row:has-text('hidden.txt')").count(),
      0,
      "nothing expanded shows the hidden file — correct",
    );

    // The refresh action remains beside the bell: a click still refetches
    // (fresh root request on the wire) and the tree stays whole.
    const rootFetches = () =>
      page.evaluate(
        () =>
          (window as unknown as { __fsSent: { type: string; path?: string }[] }).__fsSent.filter(
            (m) => m.type === "fs_listdir" && m.path === "",
          ).length,
      );
    const beforeClick = await rootFetches();
    await page.locator(".folder-tree-refresh").click();
    await page.waitForFunction(
      (n) =>
        (window as unknown as { __fsSent: { type: string; path?: string }[] }).__fsSent.filter(
          (m) => m.type === "fs_listdir" && m.path === "",
        ).length > n,
      beforeClick,
      { timeout: 5_000 },
    );
    await page.waitForSelector(".folder-tree-file-row:has-text('fresh.txt')");

    // The lazy invariant survives the live tree: not one whole-tree request.
    assert.ok(
      (await fsSent(page)).every((m) => m.type !== "fs_list"),
      "a whole-tree fs_list rode the live-tree flow",
    );
    await page.locator(".ab-folder-tree").click(); // close the panel for later tests
  } finally {
    seed.close();
    await page.goto(backUrl);
    await page.waitForSelector("textarea");
    rmSync(ws, { recursive: true, force: true });
  }
});

// C.2 — the automated Phase-A regression guard; assertAxeClean (scope, tags,
// and the accepted-exception policy) lives in e2e-harness.ts.
test("C.2: axe-core finds no serious/critical WCAG violations across the app", async () => {
  // Own daemon + relay stub so every surface (including the connect-device
  // QR card, which needs a relay) is reachable and the state is controlled.
  const relay = await startRelayStub({});
  const token = "e2e-axe-9c2f";
  const dax = await startDaemon({
    MIRAFOLD_TOKEN: token,
    MIRAFOLD_RELAY_URL: relay.url,
    MIRAFOLD_RELAY_CODE: "e2e-axe-pairing-code-1a2b",
  });
  const p = await browser.newPage();
  try {
    const baseAx = `http://127.0.0.1:${dax.port}`;
    await p.goto(`${baseAx}/?token=${token}`);

    // 1) AgentPicker ("choose your agent") — empty registry opens here.
    await p.waitForSelector(".agent-picker-agent");
    await assertAxeClean(p, "agent-picker");

    // 2) A live session with a rendered transcript + checklist.
    await p.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await p.waitForURL(/\/s\/[\w-]+/);
    await p.waitForSelector(".demo-banner");
    await p.locator("textarea").click();
    await p.keyboard.type(MOCK_PROMPTS["checklist"]);
    await p.keyboard.press("Enter");
    await p.waitForSelector("text=Plan complete — all four steps done.", { timeout: 30_000 });
    await assertAxeClean(p, "session transcript");

    // 2b) folder tree files panel open, tree listed (E.3).
    await p.locator(".ab-folder-tree").click();
    await p.waitForSelector(".folder-tree-panel .folder-tree-row");
    await assertAxeClean(p, "files panel");
    await p.locator(".ab-folder-tree").click(); // close before the next surface

    // 2c) The ⤢ enlarged file view (E.6) — a near-full-screen surface over a
    // dimmed workspace, i.e. its own focus/labelling problem, swept for the
    // first time 2026-07-30 (the accessibility statement named it as unswept).
    await p.locator(".ab-folder-tree").click();
    await p.waitForSelector(".folder-tree-panel .folder-tree-row");
    // Pick a named safe fixture. Alphabetical-first is `.env.example` in this
    // checkout, and dotenv files are intentionally opaque to this test run.
    await p.locator(".folder-tree-file-row", { hasText: "README.md" }).click();
    await p.waitForSelector(".folder-tree-view .fv-content").catch(async () =>
      assert.fail(
        `enlarged-view fixture did not open; selected=${JSON.stringify(await p.locator(".folder-tree-file-name").allInnerTexts())} ` +
          `view=${JSON.stringify(await p.locator(".folder-tree-view").allInnerTexts())}`,
      ),
    );
    await p.locator(".folder-tree-enlarge").click();
    await p.waitForSelector(".folder-tree-file.is-maximized");
    await assertAxeClean(p, "enlarged file view");
    await p.locator(".folder-tree-enlarge").click();
    await p.waitForSelector(".folder-tree-file.is-maximized", { state: "detached" });
    await p.locator(".ab-folder-tree").click(); // close the panel

    // 2d) The pin dock — a live region of pinned components that outlives the
    // turn that made them, and the one surface whose content the AGENT wrote.
    const pinnable = p.locator(".turn-render").first();
    await pinnable.hover();
    await pinnable.locator(".pin-btn").click();
    await p.waitForSelector(".pin-dock, .pin-stub");
    await assertAxeClean(p, "pin dock");

    // 2e) The `!` passthrough's stdin bar (4.9) — shell-owned, appears only
    // for the issuing viewport, and masks itself on a password prompt. `sleep`
    // holds it open long enough to sweep; Escape kills the command after.
    await p.locator("textarea").click();
    await p.keyboard.type("!sleep 20");
    await p.keyboard.press("Enter");
    await p.waitForSelector(".bang-bar-input");
    await assertAxeClean(p, "bang input bar");
    await p.locator(".bang-bar-input").click();
    await p.keyboard.press("Escape"); // kill the command
    await p.waitForSelector(".bang-bar-input", { state: "detached" });

    // 3) Settings / theme card (a dialog).
    await p.locator(".sb-settings").click();
    await p.waitForSelector("[role=dialog]");
    await assertAxeClean(p, "settings dialog");
    await p.keyboard.press("Escape");

    // 4) Connect-device (a dialog; needs the relay above).
    await p.locator(".sb-pair").click();
    await p.waitForSelector(".pair-card");
    await assertAxeClean(p, "connect-device dialog");
    await p.keyboard.press("Escape");

    // 5) Mission control (fleet) — now has one session in the list.
    await p.goto(`${baseAx}/`);
    await p.waitForSelector(".fleet-title");
    await p.waitForSelector(".fleet-link");
    await assertAxeClean(p, "fleet view");
  } finally {
    await p.close();
    await dax.stop();
    await relay.stop();
  }
});

test("CS: manage subscription — status, cancel behind its confirm, scheduled state, undo", async () => {
  // A licensed daemon against a stateful billing-backend stub: /api/subscription
  // reads, /cancel schedules at period end, /uncancel clears. The daemon only
  // ever POSTs the license key; end-of-period timing is the SITE's business
  // (pinned in the site repo's own suite). Midday-UTC instants keep the
  // rendered dates timezone-stable.
  const relay = await startRelayStub({});
  const KEY = "mf_e2ecancelabcdefghijklmnop";
  let cancelAt: string | null = null;
  const seenKeys: string[] = [];
  const billing = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += String(c)));
    req.on("end", () => {
      let body: { licenseKey?: unknown } = {};
      try {
        body = JSON.parse(raw) as { licenseKey?: unknown };
      } catch {
        /* the entitlement warm-up may probe with anything — fall through */
      }
      if (typeof body.licenseKey === "string") seenKeys.push(body.licenseKey);
      const url = req.url ?? "";
      if (!url.startsWith("/api/subscription")) {
        // The boot-time entitlement exchange: a valid, active subscriber.
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ token: "e2e.signed.token", exp: Math.floor(Date.now() / 1000) + 48 * 3600 }));
        return;
      }
      if (body.licenseKey !== KEY) {
        res.writeHead(403, { "content-type": "application/json" });
        res.end(JSON.stringify({ reason: "unknown license key" }));
        return;
      }
      if (url === "/api/subscription/cancel") cancelAt = "2026-09-01T12:00:00Z";
      if (url === "/api/subscription/uncancel") cancelAt = null;
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ status: "active", periodEnd: "2026-09-01T12:00:00Z", cancelAt }));
    });
  });
  await new Promise<void>((resolve) => billing.listen(0, "127.0.0.1", resolve));
  const billingPort = (billing.address() as { port: number }).port;

  const token = "e2e-cs-9c2f";
  const d2 = await startDaemon({
    MIRAFOLD_TOKEN: token,
    MIRAFOLD_RELAY_URL: relay.url,
    MIRAFOLD_RELAY_CODE: "e2e-cs-pairing-code-1a2b",
    MIRAFOLD_LICENSE_KEY: KEY,
    MIRAFOLD_ENTITLEMENT_URL: `http://127.0.0.1:${billingPort}/api/entitlement`,
    SUBSCRIPTION_MIN_GAP_MS: "0", // test clicks outrun the human-pace floor
  });
  const p = await browser.newPage();
  try {
    await p.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    // An empty registry opens the agent picker overlay, which sits over the
    // fleet's pair button — enter a session and use the status bar's instead
    // (both hosts render the same card).
    await p.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await p.waitForURL(/\/s\/[\w-]+/);

    // The resting UI shows only the pair button; nothing cancel-shaped.
    await p.locator(".sb-pair").click();
    await p.waitForSelector(".pair-card");
    // A valid key carries the relay: the QR is real (PB.2).
    await p.waitForSelector(".pair-qr");
    const manage = p.locator(".pair-manage", { hasText: "manage subscription" });
    assert.equal(await manage.count(), 1, "licensed daemon must offer the neutral manage link");

    // Manage → the live status line, no cancel action fired yet.
    await manage.click();
    await p.waitForSelector(".sub-line:has-text('active — renews Sep 1, 2026')");
    await assertAxeClean(p, "manage subscription");

    // The confirm step quotes the real consequence — and backing out works.
    await p.locator(".sub-btn", { hasText: "cancel subscription…" }).click();
    await p.waitForSelector(".sub-line:has-text(\"You won't be charged again\")");
    assert.match(await p.locator(".sub-line").innerText(), /Sep 1, 2026/);
    await p.locator(".sub-btn", { hasText: "keep subscription" }).click();
    await p.waitForSelector(".sub-line:has-text('active — renews Sep 1, 2026')");

    // Cancel for real: the scheduled state, with undo as the one action.
    await p.locator(".sub-btn", { hasText: "cancel subscription…" }).click();
    await p.locator(".sub-btn-danger", { hasText: "cancel subscription" }).click();
    await p.waitForSelector(".sub-line:has-text('cancellation scheduled — access ends Sep 1, 2026')");
    await p.locator(".sub-btn", { hasText: "undo cancellation" }).click();
    await p.waitForSelector(".sub-line:has-text('active — renews Sep 1, 2026')");

    // The daemon presented the key on every request…
    assert.ok(seenKeys.length >= 3);
    assert.ok(seenKeys.every((k) => k === KEY));
    // …and the key itself never reached the page (secrets stay server-side).
    assert.ok(!(await p.content()).includes(KEY), "license key leaked into the DOM");
  } finally {
    await p.close();
    await d2.stop();
    await relay.stop();
    await new Promise((resolve) => billing.close(resolve));
  }
});

test("no relay: the pair button is still there and opens the Mirafold Pro offer", async () => {
  // The shared daemon runs with every relay/entitlement variable scrubbed —
  // exactly a fresh install. The button is a fixture of the status bar; the
  // card tells the truth (no relay, here's how to get one) and its one action
  // is an ordinary link to the pay page: new tab, no opener, nothing scripted.
  await page.goto(base);
  // An empty registry opens the agent picker over the fleet's button; a
  // populated one shows the fleet. Either way, enter a session and use the
  // status bar's button (both hosts render the same card).
  await page.locator(".agent-picker-card, .fleet-new").first().waitFor();
  if (!(await page.locator(".agent-picker-card").count())) await page.locator(".fleet-new").click();
  await page.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
  await page.waitForURL(/\/s\/[\w-]+/);
  await page.waitForSelector(".prompt-box textarea");
  await page.locator(".status-bar .sb-pair").click();
  await page.waitForSelector(".pair-card");
  assert.equal(await page.locator(".pair-qr").count(), 0, "no QR without a relay");
  assert.equal(await page.locator(".pair-manage").count(), 0, "nothing to manage without a key");
  const cta = page.locator(".pair-card a.pair-cta");
  assert.equal(await cta.count(), 1);
  assert.equal(await cta.getAttribute("href"), "https://mirafold.com/pay");
  assert.equal(await cta.getAttribute("target"), "_blank");
  assert.equal(await cta.getAttribute("rel"), "noopener noreferrer");
  assert.match(await page.locator(".pair-card").innerText(), /Mirafold Pro/);
  await assertAxeClean(page, "pair card, no relay");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".pair-card", { state: "detached" });

  // The user's own opt-out is not a sales opportunity: the card names the
  // setting and offers no link.
  const token = "e2e-off-4b1d";
  const d2 = await startDaemon({ MIRAFOLD_TOKEN: token, MIRAFOLD_RELAY_URL: "off" });
  const p = await browser.newPage();
  try {
    await p.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    await p.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await p.waitForURL(/\/s\/[\w-]+/);
    await p.waitForSelector(".prompt-box textarea");
    await p.locator(".status-bar .sb-pair").click();
    await p.waitForSelector(".pair-card");
    assert.equal(await p.locator(".pair-cta").count(), 0, "an opted-out daemon is not upsold");
    assert.match(await p.locator(".pair-card").innerText(), /MIRAFOLD_RELAY_URL=off/);
  } finally {
    await p.close();
    await d2.stop();
  }
});

test("PB.2: a refused license key — no QR, the reason, the pay link; a phone is never upsold", async () => {
  // The billing backend refuses the exchange (unknown key / lapsed). The
  // relay is configured, so the daemon dials — and the card must not draw a
  // QR the relay would refuse: it quotes the refusal, offers the pay page,
  // and keeps the manage link (which shows the backend's own status).
  const relay = await startRelayStub({});
  const billing = createServer((req, res) => {
    req.on("data", () => {});
    req.on("end", () => {
      res.writeHead(403, { "content-type": "application/json" });
      res.end(JSON.stringify({ reason: "unknown license key" }));
    });
  });
  const billingPort = await new Promise<number>((resolve) =>
    billing.listen(0, "127.0.0.1", () => resolve((billing.address() as { port: number }).port)),
  );
  const token = "e2e-pb2-7d3a";
  const d2 = await startDaemon({
    MIRAFOLD_TOKEN: token,
    MIRAFOLD_RELAY_URL: relay.url,
    MIRAFOLD_RELAY_CODE: "e2e-pb2-pairing-code-1a2b",
    MIRAFOLD_LICENSE_KEY: "mf_e2e_bogus_key_00000000000",
    MIRAFOLD_ENTITLEMENT_URL: `http://127.0.0.1:${billingPort}/api/entitlement`,
  });
  const p = await browser.newPage();
  try {
    await p.goto(`http://127.0.0.1:${d2.port}/?token=${token}`);
    await p.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await p.waitForURL(/\/s\/[\w-]+/);
    await p.waitForSelector(".prompt-box textarea");
    await p.locator(".status-bar .sb-pair").click();
    await p.waitForSelector(".pair-card");
    await p.waitForSelector(".pair-card q:has-text('unknown license key')");
    assert.equal(
      await p.locator(".pair-card q.pair-quote").evaluate((el) => getComputedStyle(el).unicodeBidi),
      "isolate",
      "the quoted backend line is bidi-isolated from our sentence",
    );
    assert.equal(await p.locator(".pair-qr").count(), 0, "a QR the relay would refuse");
    const cta = p.locator(".pair-card a.pair-cta");
    assert.equal(await cta.getAttribute("href"), "https://mirafold.com/pay");
    assert.equal(await cta.getAttribute("rel"), "noopener noreferrer");
    assert.equal(await p.locator(".pair-manage", { hasText: "manage subscription" }).count(), 1);
    assert.ok(!(await p.content()).includes("mf_e2e_bogus"), "license key leaked into the DOM");
    await assertAxeClean(p, "pair card, refused key");
  } finally {
    await p.close();
    await d2.stop();
    await relay.stop();
    await new Promise((resolve) => billing.close(resolve));
  }
});

test("an uncaught front-end error lands in the daemon's log (client_error path)", async () => {
  // The shared page still holds a live socket (fleet or session — both run
  // one). A deferred throw escapes the evaluate call itself and surfaces as
  // window "error", which ws.ts forwards over the wire.
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error("e2e-client-error-probe");
    }, 0);
  });
  for (let i = 0; i < 50 && !d.logs().includes("e2e-client-error-probe"); i++) {
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.match(d.logs(), /error: client error: Error: e2e-client-error-probe/);
});

test("copy works when the async Clipboard API is refused or absent — never a dead click (Desktop, 2026-08-31)", () => withFreshMockSession(browser, TOKEN, async (page) => {
  // Headless Chromium grants clipboard writes, so Mirafold Desktop's
  // default-deny policy is simulated: writeText rejects with the same
  // NotAllowedError Electron's permission gate produces. Record what the
  // gesture-gated fallback actually copies: execCommand("copy") fires a copy
  // event over the selection it wrote.
  await page.evaluate(() => {
    const copies: string[] = [];
    (window as unknown as { __mfCopies: string[] }).__mfCopies = copies;
    document.addEventListener("copy", () => copies.push(document.getSelection()?.toString() ?? ""));
  });
  // A string, not a function: the test transpiler's function-naming helper
  // would otherwise ride into the page (`__name is not defined`).
  await page.evaluate(
    "Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: function () { return Promise.reject(new DOMException('Write permission denied.', 'NotAllowedError')); } })",
  );
  await typePrompt(page, "show a snippet");
  const block = page.locator(".rc-code", { hasText: "loadConfig" });
  await block.waitFor({ timeout: 15_000 });
  await page.locator(".stop-btn").waitFor({ state: "detached", timeout: 30_000 });

  await block.locator(".rc-copy").click();
  await block.locator(".rc-copy", { hasText: /^copied$/ }).waitFor({ timeout: 5_000 });
  const readCopies = () => page.evaluate(() => (window as unknown as { __mfCopies: string[] }).__mfCopies);
  let copies = await readCopies();
  assert.equal(copies.length, 1, "the fallback path wrote the clipboard once");
  // The raw source, not the rendered gutter: six lines, the snippet's own tokens.
  assert.equal(copies[0].trim().split("\n").length, 6, `copied text: ${JSON.stringify(copies[0])}`);
  assert.match(copies[0], /loadConfig/);
  assert.match(copies[0], /readFile\(path/);

  // The API can also be entirely absent (no secure context): same outcome.
  await block.locator(".rc-copy", { hasText: /^copy$/ }).waitFor({ timeout: 5_000 });
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }));
  await block.locator(".rc-copy").click();
  await block.locator(".rc-copy", { hasText: /^copied$/ }).waitFor({ timeout: 5_000 });
  copies = await readCopies();
  assert.equal(copies.length, 2);
  assert.equal(copies[1], copies[0], "the absent-API path copies the same text");
  // Focus went back where it was: the fallback's off-screen textarea never keeps it.
  assert.notEqual(await page.evaluate(() => document.activeElement?.tagName), "TEXTAREA");

  // Both paths refused: the button SAYS so — a dead click is the bug this
  // test exists for, and silence is its quietest form (test-audit 2026-08-31).
  await block.locator(".rc-copy", { hasText: /^copy$/ }).waitFor({ timeout: 5_000 });
  await page.evaluate("document.execCommand = function () { return false; }");
  await block.locator(".rc-copy").click();
  await block.locator(".rc-copy", { hasText: /^copy failed$/ }).waitFor({ timeout: 5_000 });
  assert.equal((await readCopies()).length, 2, "nothing was written");
  await page.evaluate("delete document.execCommand");

  // The dock is a second frame with its own pin control in the same corner:
  // a pinned painting's copy button must be clickable there too.
  await block.locator(".rc-copy", { hasText: /^copy$/ }).waitFor({ timeout: 5_000 });
  await page.locator(".turn-render", { has: block }).hover();
  await page.locator(".turn-render", { has: block }).locator(".pin-btn").click();
  const docked = page.locator(".pin-dock .rc-code", { hasText: "loadConfig" });
  await docked.waitFor();
  // The reservation itself, not a hit-test coincidence: the copy button
  // ends before the dock's own pin control begins (cold review 2026-08-31
  // measured the unreserved overlap at 0.02 px — a font away from passing).
  const copyBox = (await docked.locator(".rc-copy").boundingBox())!;
  const dockPinBox = (await page.locator(".pin-dock-item", { has: page.locator(".rc-code", { hasText: "loadConfig" }) }).locator(".pin-btn").boundingBox())!;
  assert.ok(copyBox.x + copyBox.width <= dockPinBox.x, `dock copy button (ends ${copyBox.x + copyBox.width}) overlaps its pin control (starts ${dockPinBox.x})`);
  await docked.locator(".rc-copy").click();
  await docked.locator(".rc-copy", { hasText: /^copied$/ }).waitFor({ timeout: 5_000 });
  assert.equal((await readCopies()).length, 3, "the docked copy button wrote the clipboard");
}));

test("a stored pin whose painting is gone opens no dock, and a fallback session inherits no pins (review 2026-08-31)", () => withFreshMockSession(browser, TOKEN, async (page, base) => {
  const sessionId = await page.evaluate(() => location.pathname.slice("/s/".length));
  // Stale: an id the transcript will never carry again (a trimmed replay,
  // an agent-chosen id that never repaints).
  await page.evaluate((id) => localStorage.setItem(`mirafold-pins-${id}`, JSON.stringify(["gone-forever"])), sessionId);
  await page.reload();
  await page.locator(".prompt-box textarea").waitFor();
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".pin-dock, .pin-tab").count(), 0, "no dock for a painting that isn't there");

  // Foreign: pins stored for a session the daemon no longer has. Attaching
  // to that id falls back to a fresh session — which must start unpinned,
  // and must not have the dead session's pins written under its own key.
  await page.evaluate(() => localStorage.setItem("mirafold-pins-deadbeef", JSON.stringify(["from-a-dead-session"])));
  await page.goto(`${base}/s/deadbeef`);
  await page.waitForURL((url) => url.pathname.startsWith("/s/") && !url.pathname.endsWith("deadbeef"), { timeout: 15_000 });
  await page.locator(".prompt-box textarea").waitFor();
  const newId = await page.evaluate(() => location.pathname.slice("/s/".length));
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".pin-dock, .pin-tab").count(), 0);
  assert.equal(await page.evaluate((id) => localStorage.getItem(`mirafold-pins-${id}`), newId), null, "the new session inherited no pins");
  assert.equal(await page.evaluate(() => localStorage.getItem("mirafold-pins-deadbeef")), null, "the dead session's pins were dropped");
}));
