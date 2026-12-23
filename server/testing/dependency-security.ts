// Minimum patched versions from the December 2026 dependency advisory pass.
export const securityFloors: Record<string, string> = {
  "@modelcontextprotocol/sdk": "1.32.0",
  "@hono/node-server": "2.1.6",
  "body-parser": "2.4.0",
  "cross-spawn": "7.1.1",
  dompurify: "3.5.0",
  electron: "43.8.1",
  "es-toolkit": "1.53.1",
  "fast-uri": "3.1.9",
  hono: "4.13.16",
  "ip-address": "10.7.4",
  katex: "0.18.2",
  "proxy-addr": "2.0.8",
  qs: "6.16.1",
  semver: "7.8.6",
  "shell-quote": "1.11.0",
  "source-map-js": "1.2.2",
  undici: "7.30.1",
  vite: "8.1.7",
  ws: "8.23.0",
  zod: "4.6.6",
};

export function atSecurityFloor(version: string, floor: string): boolean {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return false;
  const actual = version.split(".").map(Number);
  const minimum = floor.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (actual[i]! !== minimum[i]!) return actual[i]! > minimum[i]!;
  }
  return true;
}
