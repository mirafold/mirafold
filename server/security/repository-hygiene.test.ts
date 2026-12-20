import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { atSecurityFloor, securityFloors } from "../testing/dependency-security";

const ROOT = path.resolve(import.meta.dirname, "../..");
const require = createRequire(import.meta.url);

test("DA.5: Git ignores dotenv secret-name variants while retaining the public root template", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "mirafold-ignore-"));
  try {
    execFileSync("git", ["init", "--quiet"], { cwd: dir });
    writeFileSync(path.join(dir, ".gitignore"), readFileSync(path.join(ROOT, ".gitignore"), "utf8"));
    const ignored = (candidate: string) =>
      spawnSync(
        "git",
        ["-c", "core.excludesFile=/dev/null", "check-ignore", "--no-index", "--quiet", candidate],
        { cwd: dir },
      ).status === 0;

    // Path-only probes: no dotenv file is created or read by this test.
    for (const candidate of [
      ".env",
      ".env.local",
      ".env.production",
      "service.env",
      "service.env.local",
      "nested/.env",
      "nested/.env.local",
      "nested/.env.example",
      "nested/service.env.production",
    ]) {
      assert.equal(ignored(candidate), true, candidate);
    }
    assert.equal(ignored(".env.example"), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Check every matching stanza: upgrading a direct dependency can leave an
// older, vulnerable copy under a different transitive selector.
const lock = readFileSync(path.join(ROOT, "yarn.lock"), "utf8");
for (const [name, floor] of Object.entries(securityFloors)) {
  test(`dependency security: every locked ${name} meets ${floor}`, () => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const stanza = new RegExp(`^(?:${escaped}@|"${escaped}@)[^\\n]*:\\n  version "([^"]+)"`, "gm");
    const locked = [...lock.matchAll(stanza)].map((match) => match[1]!);
    assert.ok(locked.length > 0, `${name} has a lock entry`);
    for (const version of locked) {
      assert.ok(atSecurityFloor(version, floor), `locked ${name} ${version} is below ${floor}`);
    }
  });
}

test("the installed qs meets its security floor", () => {
  const installed = (require("qs/package.json") as { version: string }).version;
  assert.ok(atSecurityFloor(installed, securityFloors.qs!), `installed qs ${installed} is below ${securityFloors.qs}`);
});
