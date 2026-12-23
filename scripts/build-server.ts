import { build, type Metafile } from "esbuild";
import { builtinModules } from "node:module";
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "..");
const SDK = "@anthropic-ai/claude-agent-sdk";
const SDK_IMPORT = "./vendor/claude-agent-sdk/sdk.mjs";
const NATIVE = ["@lydell/node-pty", "@parcel/watcher"];
const BUILTINS = new Set(builtinModules.flatMap((name) => [name, `node:${name}`]));
type Manifest = { name: string; version: string; license?: string; devDependencies?: Record<string, string>; optionalDependencies?: Record<string, string> };
export type RuntimePackage = { name: string; version: string; path: string; license?: string };

export function runtimeFileAllowed(name: string): boolean {
  return name !== "node_modules" && name !== ".git" && name !== ".bin" &&
    name !== ".env" && !name.endsWith(".env") && !name.startsWith(".env.") && !name.includes(".env.");
}

async function manifest(directory: string): Promise<Manifest> {
  return JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
}

export function verifySdkVersions(pkg: Manifest, sdk: Manifest): void {
  if (pkg.devDependencies?.[SDK] !== sdk.version) throw new Error("Pin the SDK to the native executable version");
  for (const [name, version] of Object.entries(sdk.optionalDependencies ?? {})) {
    if (!name.startsWith(`${SDK}-`) || pkg.optionalDependencies?.[name] !== version) throw new Error(`Native SDK version mismatch: ${name}`);
  }
}

export async function copyPortablePackage(source: string, destination: string): Promise<void> {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (!runtimeFileAllowed(entry.name)) continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Runtime package contains a symlink: ${from}`);
    if (entry.isDirectory()) await copyPortablePackage(from, to);
    else if (entry.isFile()) {
      if (/\.(node|exe)$/i.test(entry.name)) throw new Error(`Native executable cannot enter the portable runtime: ${from}`);
      await copyFile(from, to);
    } else throw new Error(`Unsupported runtime package entry: ${from}`);
  }
}

async function packageInventory(root: string, meta: Metafile): Promise<RuntimePackage[]> {
  const packages = new Map<string, RuntimePackage>();
  for (const input of Object.keys(meta.inputs)) {
    if (!input.startsWith("node_modules/")) continue;
    // The last node_modules segment identifies the package, including a nested version.
    const prefix = input.slice(0, input.lastIndexOf("node_modules/") + 13);
    const parts = input.slice(prefix.length).split("/");
    const relative = prefix + parts.slice(0, parts[0]!.startsWith("@") ? 2 : 1).join("/");
    if (packages.has(relative)) continue;
    const pkg = await manifest(path.join(root, relative));
    packages.set(relative, { name: pkg.name, version: pkg.version, path: relative, license: pkg.license });
  }
  return [...packages.values()].sort((a, b) => a.path.localeCompare(b.path, "en"));
}

/** Bundle the locked JS imports so a consumer lock cannot substitute older
 * copies. Keep the SDK's own files intact: it locates its native CLI relative
 * to sdk.mjs. Native packages remain platform-selected npm dependencies. */
export async function buildServer(root = ROOT, outdir = path.join(root, "dist-server")): Promise<RuntimePackage[]> {
  const sdkDirectory = path.join(root, "node_modules", SDK);
  const sdk = await manifest(sdkDirectory);
  verifySdkVersions(await manifest(root), sdk);
  // Generated output only; stale dependencies must never survive a rebuild.
  await rm(outdir, { recursive: true, force: true });
  const result = await build({
    absWorkingDir: root, entryPoints: ["server/index.ts", "server/render-mcp.ts"],
    bundle: true, platform: "node", format: "esm", outdir, metafile: true,
    external: NATIVE,
    // ws's optional native accelerators are not shipped; use its supported JS path.
    define: { "process.env.WS_NO_BUFFER_UTIL": '"1"', "process.env.WS_NO_UTF_8_VALIDATE": '"1"' },
    banner: { js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);' },
    plugins: [{ name: "unmodified-claude-sdk", setup(builder) {
      builder.onResolve({ filter: /^@anthropic-ai\/claude-agent-sdk$/ }, () => ({ path: SDK_IMPORT, external: true }));
    } }],
  });
  for (const output of Object.values(result.metafile.outputs)) {
    for (const item of output.imports) {
      if (item.external && !BUILTINS.has(item.path) && !NATIVE.includes(item.path) && item.path !== SDK_IMPORT) {
        throw new Error(`Unexpected external runtime dependency: ${item.path}`);
      }
    }
  }
  await copyPortablePackage(sdkDirectory, path.join(outdir, "vendor/claude-agent-sdk"));
  const packages = await packageInventory(root, result.metafile);
  packages.push({ name: SDK, version: sdk.version, path: "vendor/claude-agent-sdk", license: sdk.license });
  await writeFile(path.join(outdir, "runtime-dependencies.json"), `${JSON.stringify({ packages }, null, 2)}\n`);
  console.log(`Built server with ${packages.length} locked JavaScript packages; native executables remain external.`);
  return packages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildServer();
