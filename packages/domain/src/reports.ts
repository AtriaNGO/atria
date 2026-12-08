import type { Grosze } from "./money";
import type { Account, Entry } from "./types";
import { trialBalance } from "./trial-balance";

export interface Rzis { revenue: Grosze; costs: Grosze; financial: Grosze; result: Grosze; lines: { code: string; label: string; amount: Grosze }[] }

const net = (rows: ReturnType<typeof trialBalance>, prefix: string, side: "credit" | "debit") =>
  rows.filter((r) => r.account.startsWith(prefix)).reduce((s, r) => s + (side === "credit" ? r.balanceCredit - r.balanceDebit : r.balanceDebit - r.balanceCredit), 0);

/** Rachunek zysków i strat. Jedna definicja kont wynikowych (4xx, 7xx, 870) wspólna z zamknięciem roku. */
export function rzis(entries: Entry[], chart: Account[]): Rzis {
  const rows = trialBalance(entries, chart);
  const stat = ["700", "701", "702", "710", "720", "740"].reduce((s, p) => s + net(rows, p, "credit"), 0);
  const fin = net(rows, "750", "credit") + net(rows, "755", "credit");
  const sevenNet = net(rows, "7", "credit");
  const other = sevenNet - stat - fin; // 759, 760, 765, 770, 799 i pozostałe 7xx (765 z minusem)
  const costs = net(rows, "4", "debit");
  const tax = net(rows, "870", "debit");
  const result = sevenNet - costs - tax;
  return {
    revenue: stat, costs, financial: fin, result,
    lines: [
      { code: "A", label: "Przychody z działalności statutowej", amount: stat },
      { code: "B", label: "Koszty działalności", amount: costs },
      { code: "K", label: "Przychody finansowe", amount: fin },
      { code: "L", label: "Pozostałe przychody i koszty operacyjne (netto)", amount: other },
      { code: "N", label: "Podatek dochodowy", amount: tax },
      { code: "Z", label: "Wynik finansowy", amount: result },
    ],
  };
}

const isResultAccount = (a: string) => /^[47]/.test(a) || a.startsWith("870");

/** Zamknięcie roku: jedno PK z 31.12 przenoszące każde saldo 4xx, 7xx i 870 na 860, po właściwej stronie. */
export function closingEntries(entries: Entry[], chart: Account[]): Entry[] {
  const out: Entry[] = [];
  for (const r of trialBalance(entries, chart)) {
    if (!isResultAccount(r.account)) continue;
    if (r.balanceDebit > 0) out.push({ debit: "860", credit: r.account, amount: r.balanceDebit });
    if (r.balanceCredit > 0) out.push({ debit: r.account, credit: "860", amount: r.balanceCredit });
  }
  return out;
}

export function journal(docs: { number: string; date: string; entries: Entry[] }[]) {
  return docs.flatMap((d) => d.entries.map((e) => ({ ...e, number: d.number, date: d.date }))).sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number, "pl", { numeric: true }));
}

/** Dokument zamknięcia roku (PK z numerem ZR/RRRR). Wyłączany z RZiS, żeby wynik był widoczny po zamknięciu. */
export const closingNumber = (year: number) => `ZR/${year}`;
export const isClosingDoc = (d: { kind: string; number: string }) => d.kind === "PK" && d.number.startsWith("ZR/");
