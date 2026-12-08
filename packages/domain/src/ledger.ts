import type { Grosze } from "./money";
import type { Document, Entry } from "./types";

export const BANK_ACCOUNT = "130";

/** Dekret faktury kosztowej (FZ): Wn koszt / Ma 202. */
export function postPurchaseInvoice(amount: Grosze, costAccount = "401-01"): Entry[] {
  return amount > 0 ? [{ debit: costAccount, credit: "202", amount }] : [];
}

/** Zapłata faktury z banku: Wn 202 / Ma 130. */
export function postPayment(amount: Grosze, bank = BANK_ACCOUNT): Entry[] {
  return amount > 0 ? [{ debit: "202", credit: bank, amount }] : [];
}

export function settledAmount(invoiceId: string, payments: Document[], links: Map<string, string>): Grosze {
  return payments.filter((p) => links.get(p.id) === invoiceId).reduce((s, p) => s + p.amount, 0);
}
