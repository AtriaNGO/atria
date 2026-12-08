import type { Grosze } from "./money";
import type { Account, Entry } from "./types";
import { trialBalance } from "./trial-balance";

export interface ReportLine { code: string; label: string; amount: Grosze }
export interface BalanceSheet {
  assets: ReportLine[]; passives: ReportLine[]; totalAssets: Grosze; totalPassives: Grosze; balanced: boolean;
  /** Wynik bieżącego roku, jeszcze nieprzeniesiony na konto 860. */
  openResult: Grosze; technical: Grosze;
}

const isResult = (a: string) => /^[47]/.test(a) || a.startsWith("870");

/**
 * Bilans uproszczony z sald kont. Konta wynikowe (4xx, 7xx, 870) nie wchodzą do bilansu wprost: ich saldo
 * pokazujemy jako wynik bieżącego roku, dopóki rok nie zostanie zamknięty (wtedy wynik jest na 860).
 * Układ jest orientacyjny: wzór z załącznika do ustawy potwierdza księgowa.
 */
export function balanceSheet(entries: Entry[], chart: Account[]): BalanceSheet {
  const rows = trialBalance(entries, chart);
  let fixed = 0, receivables = 0, cash = 0, otherAssets = 0, funds = 0, liabilities = 0, otherLiabilities = 0, openResult = 0, technical = 0;
  for (const r of rows) {
    const net = r.balanceDebit - r.balanceCredit; // >0 saldo Wn
    if (isResult(r.account)) { openResult -= net; continue; }
    if (r.account === "XXX") { technical += net; if (net > 0) otherAssets += net; else otherLiabilities -= net; continue; }
    const g = r.account[0];
    if (g === "0") { if (net >= 0) fixed += net; else otherLiabilities -= net; }
    else if (g === "1") { if (net >= 0) cash += net; else otherLiabilities -= net; }
    else if (g === "2") { if (net >= 0) receivables += net; else liabilities -= net; }
    else if (g === "3") { if (net >= 0) otherAssets += net; else otherLiabilities -= net; }
    else if (g === "8") funds -= net;
    else { if (net >= 0) otherAssets += net; else otherLiabilities -= net; }
  }
  const assets: ReportLine[] = [
    { code: "A", label: "Aktywa trwałe", amount: fixed },
    { code: "B.I", label: "Należności", amount: receivables },
    { code: "B.II", label: "Środki pieniężne", amount: cash },
    { code: "B.III", label: "Pozostałe aktywa", amount: otherAssets },
  ];
  const passives: ReportLine[] = [
    { code: "A.I", label: "Fundusze i wynik z lat ubiegłych", amount: funds },
    { code: "A.II", label: "Wynik finansowy bieżącego roku (przed zamknięciem)", amount: openResult },
    { code: "B.I", label: "Zobowiązania wobec dostawców, pracowników i urzędów", amount: liabilities },
    { code: "B.II", label: "Pozostałe zobowiązania i salda odwrotne", amount: otherLiabilities },
  ];
  const sum = (l: ReportLine[]) => l.reduce((s, x) => s + x.amount, 0);
  return { assets, passives, totalAssets: sum(assets), totalPassives: sum(passives), balanced: sum(assets) === sum(passives), openResult, technical };
}

export type ReportIssue = "empty" | "notBalanced" | "yearOpen" | "technicalAccount" | "noKrs" | "noNotes";
/** Kontrole kompletności sprawozdania. `bad` blokuje uznanie sprawozdania za gotowe, `warn` wymaga uwagi. */
export function reportIssues(i: { sheet: BalanceSheet; closed: boolean; hasEntries: boolean; krs: string; notes: string }): { code: ReportIssue; severity: "bad" | "warn" }[] {
  const out: { code: ReportIssue; severity: "bad" | "warn" }[] = [];
  if (!i.hasEntries) out.push({ code: "empty", severity: "bad" });
  if (!i.sheet.balanced) out.push({ code: "notBalanced", severity: "bad" });
  if (!i.closed && i.hasEntries) out.push({ code: "yearOpen", severity: "warn" });
  if (i.sheet.technical !== 0) out.push({ code: "technicalAccount", severity: "warn" });
  if (!i.krs.trim()) out.push({ code: "noKrs", severity: "warn" });
  if (!i.notes.trim()) out.push({ code: "noNotes", severity: "warn" });
  return out;
}
