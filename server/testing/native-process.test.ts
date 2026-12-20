import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { stopNativeProcessGroup } from "./native-process";

test("native fixture cleanup closes a descendant that outlives its worker", { skip: process.platform === "win32", timeout: 5_000 }, async () => {
  // The descendant retains the output pipe and ignores graceful shutdown.
  // A worker-only kill cannot emit close while that descendant is alive.
  const script = `
    const { spawn } = require('node:child_process');
    const child = spawn(process.execPath, ['-e', 'process.on("SIGTERM",()=>{});setInterval(()=>{},1000)'], { stdio: ['ignore', process.stdout, process.stderr] });
    child.once('spawn', () => process.stdout.write(String(child.pid) + '\\n'));
    setInterval(()=>{},1000);
  `;
  const child = spawn(process.execPath, ["-e", script], { detached: true, stdio: ["ignore", "pipe", "pipe"] });
  const closed = new Promise<void>((resolve) => child.once("close", () => resolve()));
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const pid = await new Promise<number>((resolve, reject) => {
      child.once("error", reject);
      child.stdout.once("data", (bytes) => resolve(Number(String(bytes).trim())));
    });
    assert.ok(pid > 0, "the native descendant was spawned");
    stopNativeProcessGroup(child.pid);
    await Promise.race([
      closed,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("native descendant retained the worker's output pipe")), 1_500); }),
    ]);
    // Idempotent cleanup after the process group has gone.
    stopNativeProcessGroup(child.pid);
  } finally {
    if (timer) clearTimeout(timer);
    stopNativeProcessGroup(child.pid);
  }
});
