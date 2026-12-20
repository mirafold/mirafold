// Executed only by agent-compatibility.atest.ts in a fresh, credential-free
// child environment. Never launch this fixture in a developer's agent home.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type { AgentSession } from "../../adapters/types";
import type { SessionMsg } from "../../protocol";
import { nativeProvider, type NativeEngine, type FixtureMode } from "./native-provider";
import { waitFor } from "../wait-for";

assert.equal(process.env.MIRAFOLD_NATIVE_FIXTURE, "1", "this fixture requires its isolated parent harness");
const engine = process.argv[2] as NativeEngine;
const workspace = process.cwd();
const versions = JSON.parse(readFileSync(new URL("../agent-versions.json", import.meta.url), "utf8"));
const version = engine === "claude"
  ? JSON.parse(readFileSync(new URL("./package.json", import.meta.resolve("@anthropic-ai/claude-agent-sdk")), "utf8")).version
  : execFileSync(engine === "codex" ? process.env.MIRAFOLD_CODEX_BIN ?? "codex" : process.env.MIRAFOLD_GEMINI_BIN ?? "gemini", ["--version"], { encoding: "utf8", timeout: 20_000 }).trim().split(/\s+/).at(-1);
assert.equal(version, versions[engine].version, `${engine} must be the recorded, reviewed version`);
if (engine === "codex") {
  // This fixture user explicitly permits edits inside its disposable project.
  // An empty native config defaults to read-only, correctly denying the test.
  writeFileSync(path.join(process.env.CODEX_HOME!, "config.toml"), 'sandbox_mode = "workspace-write"\napproval_policy = "on-request"\n');
  // Report native sandbox startup errors before app-server reduces them to
  // "Command denied by sandbox", which hides the runner's underlying cause.
  execFileSync(process.env.MIRAFOLD_CODEX_BIN ?? "codex", ["sandbox", "--", "/bin/true"], { cwd: workspace, timeout: 10_000 });
}
const provider = await nativeProvider(engine, workspace);
process.env.GOOGLE_GEMINI_BASE_URL = provider.endpoint;
if (engine === "gemini") {
  mkdirSync(path.join(workspace, ".gemini"));
  // The headless CLI inherits this disposable user's explicit write approval.
  writeFileSync(path.join(workspace, ".gemini", "settings.json"), JSON.stringify({ tools: { allowed: ["write_file"] } }));
}
const makeSession = async (resumeId?: string): Promise<AgentSession> => {
  if (engine === "claude") {
    const { ClaudeCodeSession } = await import("../../adapters/claude-code/claude-code");
    return new ClaudeCodeSession({ workspaceDir: workspace, model: "claude-sonnet-4-6", kind: "local", endpoint: provider.endpoint, resumeId });
  }
  if (engine === "codex") {
    const { CodexSession } = await import("../../adapters/codex/codex");
    return new CodexSession({ workspaceDir: workspace, model: "gpt-5-codex", kind: "local", endpoint: provider.endpoint, resumeId });
  }
  const { GeminiCliSession } = await import("../../adapters/gemini-cli/gemini-cli");
  return new GeminiCliSession({ workspaceDir: workspace, model: "gemini-2.5-pro", resumeId });
};
let session = await makeSession();
let messages: SessionMsg[] = [];
const attach = () => session.onMessage((message) => {
  messages.push(message);
  if (message.type === "permission_request") session.resolvePermission(message.id, true);
});
attach();
const diagnostic = () => JSON.stringify(messages.filter((message) => ["error", "notice", "tool_result", "turn_end"].includes(message.type)));
const run = async (mode: FixtureMode) => {
  provider.setMode(mode);
  const before = messages.length;
  session.pushPrompt(`NATIVE_FIXTURE_${mode.toUpperCase()}: perform the fixture task.`);
  await waitFor(() => messages.slice(before).some((message) => message.type === "turn_end"), `${engine} ${mode}`, 30_000, diagnostic);
  const turn = messages.slice(before);
  assert.deepEqual(turn.filter((message) => message.type === "error"), [], diagnostic());
  assert.ok(turn.some((message) => message.type === "text_delta" && message.text.includes(`NATIVE_FIXTURE_${mode.toUpperCase()}_DONE`)), diagnostic());
  return turn;
};
try {
  const rendered = await run("render");
  assert.ok(rendered.some((message) => message.type === "render" && message.component === "card" && message.props.title === "Native fixture"), diagnostic());
  assert.ok(rendered.some((message) => message.type === "usage" && (message.inputTokens ?? 0) > 0), "native usage must reach the adapter");
  const written = await run("write");
  assert.ok(existsSync(path.join(workspace, "native.txt")), diagnostic());
  assert.equal(readFileSync(path.join(workspace, "native.txt"), "utf8"), "native edit\n");
  assert.ok(written.some((message) => message.type === "tool_use"), "native edit/command was displayed");
  assert.ok(written.some((message) => message.type === "tool_result" && !message.isError), "native edit/command completed");
  const resumeId = session.resumeId;
  assert.ok(resumeId, "the engine published a resumable conversation identity");
  session.close();
  messages = [];
  session = await makeSession(resumeId);
  attach();
  await run("resume");
  assert.equal(session.resumeId, resumeId);
  assert.ok(provider.resumedHistory, "the restarted engine restored the earlier rendered card in its model context");
  provider.setMode("hold");
  const before = messages.length;
  session.pushPrompt("NATIVE_FIXTURE_HOLD: wait for an interruption.");
  await waitFor(() => provider.held, `${engine} request reached local provider`, 20_000, diagnostic);
  session.interrupt();
  await waitFor(() => messages.slice(before).some((message) => message.type === "turn_end"), `${engine} interrupt settled`, 10_000, diagnostic);
  await run("recover");
  console.log(`${engine}: native render, edit/command, usage, resume, interrupt and recovery passed (${provider.requests} local requests)`);
} finally {
  session.close();
  provider.close();
}
