import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stopNativeProcessGroup } from "./native-process";

assert.notEqual(process.platform, "win32", "the native compatibility gate currently requires POSIX process groups");

// Explicit native tier: never discovers or uses hosted credentials. Missing
// engines fail; CI installs exact versions rather than silently skipping.
test("the recorded OpenCode executable is required by the native gate", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "mirafold-compat-opencode-version-"));
  try {
    const versions = JSON.parse(readFileSync(new URL("./agent-versions.json", import.meta.url), "utf8"));
    const version = execFileSync(process.env.OPENCODE_BIN ?? "opencode", ["--version"], {
      cwd: root,
      env: { PATH: process.env.PATH, HOME: root, XDG_CONFIG_HOME: path.join(root, "config"), XDG_DATA_HOME: path.join(root, "data"), XDG_CACHE_HOME: path.join(root, "cache"), XDG_STATE_HOME: path.join(root, "state") },
      encoding: "utf8", timeout: 20_000,
    });
    assert.equal(version.trim(), versions.opencode.version);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

for (const engine of ["claude", "codex", "gemini"]) {
  test(`${engine}: installed engine against the local scripted provider`, { timeout: 120_000 }, async (t) => {
    const root = mkdtempSync(path.join(os.tmpdir(), `mirafold-compat-${engine}-`));
    const workspace = path.join(root, "work");
    mkdirSync(workspace);
    mkdirSync(path.join(root, "codex"));
    const child = spawn(process.execPath, ["--import", import.meta.resolve("tsx"), fileURLToPath(new URL("./fixtures/native-agent.ts", import.meta.url)), engine], {
      cwd: workspace,
      detached: true,
      env: {
        PATH: process.env.PATH,
        HOME: root,
        XDG_CONFIG_HOME: path.join(root, "config"),
        XDG_DATA_HOME: path.join(root, "data"),
        XDG_CACHE_HOME: path.join(root, "cache"),
        XDG_STATE_HOME: path.join(root, "state"),
        CODEX_HOME: path.join(root, "codex"),
        CLAUDE_CONFIG_DIR: path.join(root, "claude"),
        GEMINI_CLI_HOME: path.join(root, "gemini"),
        MIRAFOLD_CODEX_BIN: process.env.MIRAFOLD_CODEX_BIN,
        MIRAFOLD_GEMINI_BIN: process.env.MIRAFOLD_GEMINI_BIN,
        MIRAFOLD_WORKSPACE_TRUST_FILE: path.join(root, "trust.json"),
        MIRAFOLD_NATIVE_FIXTURE: "1",
        NO_BROWSER: "true",
        NO_COLOR: "1",
        GEMINI_CLI_NO_RELAUNCH: "1",
        GEMINI_API_KEY: "fixture-key",
        DISABLE_AUTOUPDATER: "1",
        CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.on("data", (bytes) => { output = (output + bytes).slice(-24_000); });
    child.stderr.on("data", (bytes) => { output = (output + bytes).slice(-24_000); });
    const abort = () => stopNativeProcessGroup(child.pid);
    // A fixture can fail before session.close runs. Clear remaining engines
    // on worker exit, then wait for pipe drain before reading its output.
    child.once("exit", abort);
    t.signal.addEventListener("abort", abort, { once: true });
    try {
      const code = await new Promise<number | null>((resolve, reject) => {
        child.once("error", reject);
        child.once("close", resolve);
      });
      assert.equal(code, 0, output);
      t.diagnostic(output.trim());
    } finally {
      t.signal.removeEventListener("abort", abort);
      stopNativeProcessGroup(child.pid);
      rmSync(root, { recursive: true, force: true });
    }
  });
}

test("installed Codex protocol matches the reviewed digest, including approval requests", async () => {
  const { generateDigest } = await import("../../scripts/codex-protocol-digest.mjs" as string);
  const expected = JSON.parse(readFileSync(new URL("../adapters/codex/codex-protocol.digest.json", import.meta.url), "utf8"));
  assert.deepEqual(generateDigest(), expected, "Codex changed its protocol; inspect the schema before refreshing the digest");
});
