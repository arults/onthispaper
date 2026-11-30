import { cpSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteLib = join(root, "site/lib");
mkdirSync(siteLib, { recursive: true });

for (const name of ["paper.mjs", "cite.mjs", "preview.mjs", "path.mjs", "config.mjs"]) {
  cpSync(join(root, "src", name), join(siteLib, name));
}

const bundle = join(root, "site/hybrid.bundle.js");
const entry = join(root, "src/hybrid.mjs");
if (existsSync(join(root, "node_modules/esbuild/bin/esbuild")) || existsSync(join(root, "node_modules/esbuild"))) {
  execSync(
    `npx esbuild ${JSON.stringify(entry)} --bundle --format=esm --outfile=${JSON.stringify(bundle)} --platform=browser`,
    { stdio: "inherit", cwd: root, shell: true }
  );
} else {
  console.log("esbuild is not installed; site preview can still run without hybrid.bundle.js");
}

console.log("copied site/lib");
