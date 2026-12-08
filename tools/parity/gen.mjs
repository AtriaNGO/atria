// Zbiera „złote” wyniki funkcji szkicu na ustalonych danych. Uruchom: node tools/parity/gen.mjs
// Wynik: docs/parity/golden.json (do porównania w packages/domain/src/parity.test.ts).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const src = readFileSync(resolve(root, "docs/sketch/ksiegi-ngo-demo.html"), "utf8");

/** Wyciąga kod funkcji `function name(...) { ... }` dopasowując nawiasy klamrowe (z pominięciem napisów). */
function extract(name) {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`brak funkcji ${name}`);
  let i = src.indexOf("{", start), depth = 0, quote = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "{") depth++;
    if (c === "}" && --depth === 0) return src.slice(start, i + 1);
  }
  throw new Error(`niedomknięta funkcja ${name}`);
}

const prelude = `
const S = { settings: {} };
const KDEF = { minWage: 480600, minHourly: 3140, wyp: 1.67, youngLimit: 8552800 };
const NDEF = { kmBig: 115, kmSmall: 89, kmMoto: 69, kmMoped: 42, dieta: 4500 };
const VEH = { big: ["", "kmBig"], small: ["", "kmSmall"], moto: ["", "kmMoto"], moped: ["", "kmMoped"] };
const fmt = (x) => String(x);
function kset(k) { return KDEF[k]; }
function nset(k) { return NDEF[k]; }
function studentWarn() { return []; }
function ageAt(p, iso) { const b = p.birthDate; if (!b || !iso) return 99; let a = +iso.slice(0, 4) - +b.slice(0, 4); if (iso.slice(5) < b.slice(5)) a--; return a; }
${extract("parseMoney")}
${extract("shiftRule")}
${extract("lineRange")}
${extract("tripCalc")}
${extract("calcBill")}
`;
const api = new Function(`${prelude}; return { lineRange, tripCalc, calcBill };`)();

const golden = { generatedFrom: "docs/sketch/ksiegi-ngo-demo.html", lineRange: [], tripCalc: [], calcBill: [] };

for (const plan of [0, 100000, 123457])
  for (const pct of [0, 10, 20])
    for (const mode of ["change", "increase"])
      golden.lineRange.push({ in: { plan, pct, mode }, out: api.lineRange({ shiftPct: pct, shiftMode: mode }, { plan }) });

const day = (h) => { const m = Math.round(h * 60); const d = new Date(Date.UTC(2026, 2, 1, 8, 0) + m * 60000); return [d.toISOString().slice(0, 10), d.toISOString().slice(11, 16)]; };
for (const hours of [0, 4, 8, 10, 12, 12.5, 24, 30, 32.5, 36, 48, 50])
  for (const meals of [{ mB: 0, mL: 0, mD: 0 }, { mB: 1, mL: 1, mD: 1 }, { mB: 3, mL: 3, mD: 3 }]) {
    const [to, timeTo] = day(hours);
    const t = { kind: "delegacja", dateFrom: "2026-03-01", timeFrom: "08:00", dateTo: to, timeTo, transport: "prywatny", vehicle: "big", km: "46", tickets: "12,50", hotel: "100", otherCost: "0", ...meals };
    const r = api.tripCalc(t);
    golden.tripCalc.push({ in: { hours, km: 46, vehicle: "big", ...meals, tickets: 1250, hotel: 10000 }, out: { km: r.km, diety: r.diety, other: r.other, total: r.total } });
  }
for (const vehicle of ["big", "small", "moto", "moped"]) {
  const r = api.tripCalc({ kind: "kilometrowka", km: "123,4", vehicle });
  golden.tripCalc.push({ in: { hours: 0, km: 123.4, vehicle, mB: 0, mL: 0, mD: 0, tickets: 0, hotel: 0, kilometrowka: true }, out: { km: r.km, diety: r.diety, other: r.other, total: r.total } });
}

const adult = "1990-05-05", young = "2004-05-05";
const persons = {
  full: { birthDate: adult, zusOn: true },
  fullSick: { birthDate: adult, zusOn: true, sickness: true },
  etat: { birthDate: adult, zusOn: true, otherEmployment: true, otherEmploymentMin: true },
  studentExempt: { birthDate: young, zusOn: false },
  youngFull: { birthDate: young, zusOn: true, youngRelief: true },
};
for (const [pk, per] of Object.entries(persons))
  for (const kind of ["zlecenie", "dzielo", "wolontariat"])
    for (const brutto of [15000, 20000, 20001, 150000, 480600, 1000000])
      for (const kup50 of kind === "dzielo" ? [false, true] : [false]) {
        const r = api.calcBill(per, { kind, kup50 }, brutto, "2026-03-15");
        golden.calcBill.push({ in: { person: pk, kind, kup50, brutto }, out: { zusE: r.zusE, zusR: r.zusR, pit: r.pit, netto: r.netto, zdrow: r.zdrow, kup: r.kup, podstawa: r.podstawa } });
      }

mkdirSync(resolve(root, "docs/parity"), { recursive: true });
writeFileSync(resolve(root, "docs/parity/golden.json"), JSON.stringify(golden, null, 1));
console.log(`lineRange ${golden.lineRange.length}, tripCalc ${golden.tripCalc.length}, calcBill ${golden.calcBill.length}`);
