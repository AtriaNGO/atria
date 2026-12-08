// Granice pakietów: domain nie importuje data/ui/i18n/web; data nie importuje ui; ui nie importuje data/domain.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const rules = {
  "packages/domain": ["@atria/data", "@atria/ui", "@atria/i18n", "@atria/web", "react", "dexie"],
  "packages/data": ["@atria/ui", "@atria/web", "react"],
  "packages/ui": ["@atria/data", "@atria/domain", "@atria/web"],
  "packages/i18n": ["@atria/data", "@atria/ui", "@atria/web"],
};
let bad = 0;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "node_modules" ? [] : walk(p)) : [p]; });
for (const [dir, banned] of Object.entries(rules)) {
  for (const f of walk(dir).filter((f) => /\.(ts|tsx)$/.test(f))) {
    for (const m of readFileSync(f, "utf8").matchAll(/from\s+["']([^"']+)["']/g)) {
      if (banned.some((b) => m[1] === b || m[1].startsWith(b + "/"))) { console.error(`${f}: zakazany import ${m[1]}`); bad++; }
    }
  }
}
if (bad) process.exit(1);
console.log("granice pakietów: OK");
