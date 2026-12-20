import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildServer, copyPortablePackage, runtimeFileAllowed, verifySdkVersions } from "../../scripts/build-server";
import { atSecurityFloor, securityFloors } from "./dependency-security";

const SDK = "@anthropic-ai/claude-agent-sdk";
const ROOT = path.resolve(import.meta.dirname, "../..");

test("the SDK and all platform executables must have matching exact versions", () => {
  const sdk = { name: SDK, version: "1.0.0", optionalDependencies: { [`${SDK}-linux-x64`]: "1.0.0", [`${SDK}-win32-arm64`]: "1.0.0" } };
  const pkg = { name: "fixture", version: "1.0.0", devDependencies: { [SDK]: "1.0.0" }, optionalDependencies: { ...sdk.optionalDependencies } };
  verifySdkVersions(pkg, sdk);
  assert.throws(() => verifySdkVersions({ ...pkg, devDependencies: { [SDK]: "^1.0.0" } }, sdk), /Pin the SDK/);
  assert.throws(() => verifySdkVersions({ ...pkg, optionalDependencies: { [`${SDK}-linux-x64`]: "1.0.0" } }, sdk), /Native SDK version mismatch/);
});

test("portable package copies reject native files and symlinks", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "mirafold-runtime-copy-"));
  const out = await mkdtemp(path.join(os.tmpdir(), "mirafold-runtime-output-"));
  t.after(async () => { await rm(root, { recursive: true, force: true }); await rm(out, { recursive: true, force: true }); });
  await writeFile(path.join(root, "binding.node"), "fixture");
  await assert.rejects(copyPortablePackage(root, out), /Native executable/);
  await rm(path.join(root, "binding.node"));
  await symlink(out, path.join(root, "linked"), "dir");
  await assert.rejects(copyPortablePackage(root, out), /symlink/);
});

test("dotenv variants are excluded by filename before any traversal or read", () => {
  // Names only: these files are never created or inspected.
  for (const name of [".env", ".env.local", "service.env", "service.env.production", ".env.example", "node_modules", ".git", ".bin"]) assert.equal(runtimeFileAllowed(name), false, name);
  for (const name of ["package.json", "LICENSE", "README.md", "lib", "index.js"]) assert.equal(runtimeFileAllowed(name), true, name);
});

test("the built runtime uses locked, patched packages, preserves SDK bytes, and has complete notices", async (t) => {
  const out = await mkdtemp(path.join(os.tmpdir(), "mirafold-real-runtime-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  await writeFile(path.join(out, "stale.js"), "old generated output");
  const inventory = await buildServer(ROOT, out);
  await assert.rejects(readFile(path.join(out, "stale.js")), { code: "ENOENT" });
  const notices = await readFile(path.join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
  for (const item of inventory) {
    if (securityFloors[item.name]) assert.ok(atSecurityFloor(item.version, securityFloors[item.name]!), `${item.name}@${item.version}`);
    if (item.name !== SDK) assert.ok(notices.includes(`| ${item.name} | ${item.version} |`), `missing notice: ${item.name}@${item.version}`);
  }
  for (const file of ["sdk.mjs", "package.json", "README.md"]) {
    assert.deepEqual(await readFile(path.join(out, "vendor/claude-agent-sdk", file)), await readFile(path.join(ROOT, "node_modules", SDK, file)));
  }
  assert.ok(inventory.some((p) => p.name === "@modelcontextprotocol/sdk"));
  assert.ok(inventory.some((p) => p.name === "qs"));
});
