import type { Grosze } from "./money";
import type { Account, Entry } from "./types";

export interface TrialRow { account: string; name: string; debit: Grosze; credit: Grosze; balanceDebit: Grosze; balanceCredit: Grosze; }

/** Obroty i salda (ZOiS) na poziomie kont z dekretów. */
export function trialBalance(entries: Entry[], chart: Account[]): TrialRow[] {
  const turn = new Map<string, { d: Grosze; c: Grosze }>();
  const add = (acc: string, side: "d" | "c", v: Grosze) => {
    const t = turn.get(acc) ?? { d: 0, c: 0 };
    t[side] += v;
    turn.set(acc, t);
  };
  for (const e of entries) { add(e.debit, "d", e.amount); add(e.credit, "c", e.amount); }
  const names = new Map(chart.map((a) => [a.number, a.name]));
  return [...turn.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "pl", { numeric: true }))
    .map(([account, t]) => ({
      account, name: names.get(account) ?? account, debit: t.d, credit: t.c,
      balanceDebit: Math.max(t.d - t.c, 0), balanceCredit: Math.max(t.c - t.d, 0),
    }));
}

export function isBalanced(rows: TrialRow[]): boolean {
  const sum = (k: "debit" | "credit") => rows.reduce((s, r) => s + r[k], 0);
  return sum("debit") === sum("credit");
}
