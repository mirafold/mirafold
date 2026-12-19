import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const moduleId = "virtual:mirafold-mermaid";
const resolvedId = `\0${moduleId}`;

/** Build the iframe runtime from locked modules, including their patched
 * sanitizers. Mermaid's prebuilt script embeds its own dependency versions. */
export function buildMermaidRuntime() {
  return build({
    absWorkingDir: root,
    stdin: {
      contents: 'import mermaid from "mermaid"; globalThis.mermaid = mermaid;',
      resolveDir: root,
      sourcefile: "mermaid-runtime.js",
    },
    bundle: true,
    platform: "browser",
    format: "iife",
    minify: true,
    write: false,
    metafile: true,
  });
}

export function mermaidRuntime(): Plugin {
  let runtime: Promise<string> | undefined;
  return {
    name: "mirafold-mermaid-runtime",
    resolveId(id) {
      if (id === moduleId) return resolvedId;
    },
    async load(id) {
      if (id !== resolvedId) return;
      runtime ??= buildMermaidRuntime().then((result) => result.outputFiles[0]!.text);
      return `export default ${JSON.stringify(await runtime)};`;
    },
  };
}
