/* Generuje ikony PNG (PWA, apple-touch, favicon) z SVG w apps/web/public. Użycie: node tools/make-icons.mjs */
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
const pub = fileURLToPath(new URL("../apps/web/public/", import.meta.url));
const b = await chromium.launch({ channel: "chrome" });
for (const [src, size, out] of [["icon.svg",192,"icon-192.png"],["icon.svg",512,"icon-512.png"],["icon.svg",180,"apple-touch-icon.png"],["favicon.svg",32,"favicon-32.png"]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  const svg = fs.readFileSync(pub + src, "utf8");
  await p.setContent(`<body style="margin:0;background:transparent"><img style="width:${size}px;height:${size}px;display:block" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"></body>`);
  await p.screenshot({ path: pub + out, omitBackground: true });
}
await b.close();
