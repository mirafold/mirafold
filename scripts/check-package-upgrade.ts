// Real npm installs: a fresh consumer and the vulnerable pre-maintenance lock.
// No install scripts, model calls, or writes outside the temporary workspace.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { atSecurityFloor, securityFloors } from "../server/testing/dependency-security";

const ROOT = path.resolve(import.meta.dirname, "..");
const temp = await mkdtemp(path.join(os.tmpdir(), "mirafold-npm-upgrade-"));
// Windows .cmd wrappers cannot be launched with execFile. Find the npm CLI
// beside the first PATH wrapper (normal global and npm-exec layouts).
const npmCli = process.platform === "win32"
  ? (process.env.PATH ?? "").split(path.delimiter).flatMap((directory) =>
    existsSync(path.join(directory, "npm.cmd")) ? [
      path.join(directory, "node_modules/npm/bin/npm-cli.js"),
      path.resolve(directory, "../npm/bin/npm-cli.js"),
    ] : []).find((candidate) => existsSync(candidate))
  : undefined;
if (process.platform === "win32" && !npmCli) throw new Error("Cannot find npm's JavaScript CLI beside its PATH wrapper");
const run = (cwd: string, args: string[]) => execFileSync(npmCli ? process.execPath : "npm", [...(npmCli ? [npmCli] : []), ...args, "--cache", path.join(temp, "cache")], { cwd, encoding: "utf8", timeout: 180_000, maxBuffer: 10 * 1024 * 1024 });
const install = ["--ignore-scripts", "--no-audit", "--no-fund"];
const json = async (file: string) => JSON.parse(await readFile(file, "utf8"));

async function pack(directory: string, target: string) {
  const result = JSON.parse(run(directory, ["pack", "--ignore-scripts", "--json", "--pack-destination", temp]));
  const pkg = (Array.isArray(result) ? result : Object.values(result))[0];
  for (const file of pkg.files) {
    assert.ok(!file.path.split("/").some((name: string) => /^(?:\.env|.*\.env)(?:\.|$)/.test(name)), `dotenv filename in archive: ${file.path}`);
  }
  await cp(path.join(temp, pkg.filename), path.join(temp, target));
}

async function verify(consumer: string) {
  const root = path.join(consumer, "node_modules/mirafold");
  const inventory = await json(path.join(root, "dist-server/runtime-dependencies.json"));
  const lock = await json(path.join(consumer, "package-lock.json"));
  for (const [location, entry] of Object.entries(lock.packages)) {
    const name = location.slice(location.lastIndexOf("node_modules/") + 13);
    if (securityFloors[name]) assert.ok(atSecurityFloor((entry as { version: string }).version, securityFloors[name]!), `old dependency retained at ${location}`);
  }
  for (const pkg of inventory.packages) {
    if (securityFloors[pkg.name]) assert.ok(atSecurityFloor(pkg.version, securityFloors[pkg.name]!), `${pkg.name}@${pkg.version}`);
    assert.equal(lock.packages[`node_modules/${pkg.name}`], undefined, `${pkg.name} must not be retained from the old consumer`);
  }
  const sdkEntry = path.join(root, "dist-server/vendor/claude-agent-sdk/sdk.mjs");
  const sdk = await import(pathToFileURL(sdkEntry).href);
  assert.equal(typeof sdk.query, "function"); // imports only; never start an agent
  const require = createRequire(sdkEntry);
  const manifest = await json(path.join(root, "package.json"));
  let platformMatches = 0;
  for (const [name, version] of Object.entries(manifest.optionalDependencies)) {
    try {
      const platform = require(`${name}/package.json`);
      assert.equal(platform.version, version);
      platformMatches++;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "MODULE_NOT_FOUND") throw error;
    }
  }
  assert.ok(platformMatches > 0, "a native Claude executable must be selected for this platform");
  assert.equal(typeof require("@lydell/node-pty").spawn, "function");
  assert.equal(typeof require("@parcel/watcher").subscribe, "function");
  console.log(`${path.basename(consumer)}: ${inventory.packages.length} locked runtime packages; SDK and native modules load`);
}

try {
  await pack(ROOT, "new.tgz");
  const lock = await json(path.join(ROOT, "server/testing/fixtures/npm-upgrade-lock.json"));
  const old = path.join(temp, "old");
  await mkdir(old);
  const baseline = lock.packages["node_modules/mirafold"];
  await writeFile(path.join(old, "package.json"), JSON.stringify({ name: "mirafold", version: baseline.version, dependencies: baseline.dependencies }));
  await pack(old, "old.tgz");
  baseline.integrity = `sha512-${createHash("sha512").update(await readFile(path.join(temp, "old.tgz"))).digest("base64")}`;
  const upgrade = path.join(temp, "upgrade");
  await mkdir(upgrade);
  await writeFile(path.join(upgrade, "package.json"), JSON.stringify({ name: lock.name, version: lock.version, private: true, dependencies: { mirafold: "file:../old.tgz" } }));
  await writeFile(path.join(upgrade, "package-lock.json"), JSON.stringify(lock));
  run(upgrade, ["ci", ...install]);
  assert.equal((await json(path.join(upgrade, "node_modules/qs/package.json"))).version, "6.16.0", "the old vulnerable lock must actually be installed first");
  run(upgrade, ["install", "mirafold@file:../new.tgz", ...install]);
  await verify(upgrade);
  const fresh = path.join(temp, "fresh");
  await mkdir(fresh);
  await writeFile(path.join(fresh, "package.json"), JSON.stringify({ name: "fresh-consumer", version: "1.0.0", private: true }));
  run(fresh, ["install", "mirafold@file:../new.tgz", ...install]);
  await verify(fresh);
} finally {
  await rm(temp, { recursive: true, force: true });
}
