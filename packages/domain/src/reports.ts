import type { Grosze } from "./money";
import type { Account, Entry } from "./types";
import { trialBalance } from "./trial-balance";

export interface Rzis { revenue: Grosze; costs: Grosze; financial: Grosze; result: Grosze; lines: { code: string; label: string; amount: Grosze }[] }

const net = (rows: ReturnType<typeof trialBalance>, prefix: string, side: "credit" | "debit") =>
  rows.filter((r) => r.account.startsWith(prefix)).reduce((s, r) => s + (side === "credit" ? r.balanceCredit - r.balanceDebit : r.balanceDebit - r.balanceCredit), 0);

/** Rachunek zysków i strat: przychody 70x/740, koszty 4xx, operacyjne i finansowe 75x–76x. */
export function rzis(entries: Entry[], chart: Account[]): Rzis {
  const rows = trialBalance(entries, chart);
  const stat = net(rows, "700", "credit") + net(rows, "701", "credit") + net(rows, "702", "credit") + net(rows, "740", "credit");
  const costs = net(rows, "4", "debit");
  const fin = net(rows, "750", "credit") + net(rows, "755", "credit");
  const other = net(rows, "760", "credit") - net(rows, "765", "debit");
  const result = stat - costs + fin + other;
  return {
    revenue: stat, costs, financial: fin, result,
    lines: [
      { code: "A", label: "Przychody z działalności statutowej", amount: stat },
      { code: "B", label: "Koszty działalności", amount: costs },
      { code: "K", label: "Przychody finansowe", amount: fin },
      { code: "L", label: "Pozostałe przychody i koszty operacyjne", amount: other },
      { code: "N", label: "Wynik finansowy", amount: result },
    ],
  };
}

/** Zamknięcie roku: jedno PK z 31.12 przenoszące salda 4xx i 7xx na 860. */
export function closingEntries(entries: Entry[], chart: Account[]): Entry[] {
  const out: Entry[] = [];
  for (const r of trialBalance(entries, chart)) {
    if (/^4/.test(r.account) && r.balanceDebit > 0) out.push({ debit: "860", credit: r.account, amount: r.balanceDebit });
    if (/^7/.test(r.account) && r.balanceCredit > 0) out.push({ debit: r.account, credit: "860", amount: r.balanceCredit });
  }
  return out;
}

export function journal(docs: { number: string; date: string; entries: Entry[] }[]) {
  return docs.flatMap((d) => d.entries.map((e) => ({ ...e, number: d.number, date: d.date }))).sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number, "pl", { numeric: true }));
}
