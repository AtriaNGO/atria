import type { Grosze } from "./money";
import type { Entry, Operation } from "./types";

export const BANK_ACCOUNT = "130";
export const CASH_ACCOUNT = "100";

const pos = (e: Entry) => e.amount > 0;
const mk = (debit: string, credit: string, amount: Grosze): Entry[] => [{ debit, credit, amount }].filter(pos);

/** Faktura kosztowa (FZ): Wn koszt / Ma 202, wiersz na część podziału. */
export function postPurchaseInvoice(amount: Grosze, costAccount = "401-01"): Entry[] {
  return mk(costAccount, "202", amount);
}
export function postSplitPurchase(parts: { account: string; amount: Grosze }[]): Entry[] {
  return parts.flatMap((p) => mk(p.account, "202", p.amount));
}
/** Faktura sprzedaży (FS): Wn 201 / Ma przychód. */
export function postSalesInvoice(amount: Grosze, revenueAccount = "702"): Entry[] {
  return mk("201", revenueAccount, amount);
}
export function postPayment(amount: Grosze, bank = BANK_ACCOUNT): Entry[] {
  return mk("202", bank, amount);
}
export function postReceipt(amount: Grosze, bank = BANK_ACCOUNT): Entry[] {
  return mk(bank, "201", amount);
}

export interface Payroll { gross: Grosze; employeeZus: Grosze; pit: Grosze; employerZus: Grosze; costAccount?: string }
/** Umowa zlecenia (UZ): koszt / 230 brutto, potrącenia, koszt ZUS płatnika. Netto = brutto − ZUS − PIT. */
export function postContract(p: Payroll, paid = false, bank = BANK_ACCOUNT): Entry[] {
  const cost = p.costAccount ?? "404";
  const net = p.gross - p.employeeZus - p.pit;
  return [
    ...mk(cost, "230", p.gross),
    ...mk("230", "227", p.employeeZus),
    ...mk("230", "226", p.pit),
    ...mk("405", "227", p.employerZus),
    ...(paid ? mk("230", bank, net) : []),
  ];
}

/** 14 operacji wyciągu i kasy. Zerowe kwoty są pomijane. */
export function postOperation(op: Operation, cash = false): Entry[] {
  const m = cash ? CASH_ACCOUNT : BANK_ACCOUNT;
  const a = op.amount;
  switch (op.kind) {
    case "zapFZ": return mk("202", m, a);
    case "wypUZ": return mk("230", m, a);
    case "wplFS": return mk(m, "201", a);
    case "dotacja": return mk(m, "740", a);
    case "darowizna": return mk(m, "701-02", a);
    case "zus": return mk("227", m, a);
    case "pit": return mk("226", m, a);
    case "oplata": return mk("402-02", m, a);
    case "odsetki": return mk(m, "755", a);
    case "wydatek": return mk(op.costAccount ?? "401-01", m, a);
    case "zwrot": return mk("740", m, a);
    case "doKasy": return cash ? [] : mk(CASH_ACCOUNT, BANK_ACCOUNT, a);
    case "doBanku": return cash ? [] : mk(BANK_ACCOUNT, CASH_ACCOUNT, a);
    case "inne": return op.account ? (op.inflow ? mk(m, op.account, a) : mk(op.account, m, a)) : [];
  }
}

export function totals(entries: Entry[]) {
  return entries.reduce((s, e) => ({ debit: s.debit + e.amount, credit: s.credit + e.amount }), { debit: 0, credit: 0 });
}
