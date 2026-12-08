// Generuje packages/ui/src/tokens.css z brand/tokens.json (tokeny, nigdy hex w komponentach).
import { readFileSync, writeFileSync } from "node:fs";
const t = JSON.parse(readFileSync("brand/tokens.json", "utf8"));
const theme = (m) => t.color.tokens.map((c) => `  --${c.name}:${c.value[m]};`).join("\n");
const shadows = (m) => Object.entries(t.shadow).map(([k, v]) => `  --${k}:${v[m]};`).join("\n");
const flat = (o) => Object.entries(o).map(([k, v]) => `  --${k}:${v};`).join("\n");
const fams = Object.entries(t.type.families).map(([k, v]) => `  --font-${k}:${v};`).join("\n");
const css = `/* GENEROWANY przez tools/gen-tokens.mjs z brand/tokens.json. Nie edytuj ręcznie. */
:root,[data-theme="light"]{color-scheme:light;
${theme("light")}
${shadows("light")}
}
[data-theme="dark"]{color-scheme:dark;
${theme("dark")}
${shadows("dark")}
}
:root{
${fams}
${flat(t.spacing)}
${flat(t.radius)}
${flat(t.easing)}
${flat(t.duration)}
${flat(t.blur)}
}
`;
writeFileSync("packages/ui/src/tokens.css", css);
console.log("tokens.css zapisany");
