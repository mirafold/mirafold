import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { buildMermaidRuntime } from "../../scripts/mermaid-runtime";

test("diagram runtime uses installed sanitizers and needs no external scripts", async () => {
  const result = await buildMermaidRuntime();
  const inputs = Object.keys(result.metafile.inputs);
  assert.ok(inputs.some((name) => name.includes("node_modules/dompurify/")));
  assert.ok(inputs.some((name) => name.includes("node_modules/katex/")));
  assert.ok(!inputs.some((name) => name.endsWith("mermaid.min.js")));
  assert.equal(result.outputFiles.length, 1);
  for (const output of Object.values(result.metafile.outputs)) {
    assert.deepEqual(output.imports, [], "opaque iframe must not fetch runtime dependencies");
  }
  assert.doesNotMatch(result.outputFiles[0]!.text, /<\/script/i);

  // The actual build includes nested D3 versions with different licenses from
  // their hoisted counterparts. Every bundled version must have its own notice.
  const root = path.resolve(import.meta.dirname, "../..");
  const notices = readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");
  const checked = new Set<string>();
  for (const input of inputs) {
    const parts = input.split("/");
    const index = parts.lastIndexOf("node_modules");
    if (index < 0) continue;
    const end = index + (parts[index + 1]!.startsWith("@") ? 3 : 2);
    const directory = parts.slice(0, end).join("/");
    if (checked.has(directory)) continue;
    checked.add(directory);
    const pkg = JSON.parse(readFileSync(path.join(root, directory, "package.json"), "utf8"));
    assert.ok(notices.includes(`### ${pkg.name}@${pkg.version} (`), `missing bundled license: ${directory}`);
  }
});
