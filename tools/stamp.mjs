// Writes a hash of all saved files into sw.js, so phones notice a new release.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const sw = readFileSync(new URL("sw.js", root), "utf8");
const files = JSON.parse(/const SHELL = (\[[^\]]*\])/.exec(sw)[1]).filter((f) => f !== "./");
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync(new URL(f, root)));
// The worker's own logic counts too, without the version line.
hash.update(sw.replace(/const VERSION = "[^"]*";/, ""));
const next = sw.replace(/const VERSION = "[^"]*";/, `const VERSION = "${hash.digest("hex").slice(0, 10)}";`);
if (process.argv[2] === "--check") {
  if (next !== sw) {
    console.error("sw.js is out of date: run `just stamp`.");
    process.exit(1);
  }
} else writeFileSync(new URL("sw.js", root), next);
