import { postPayment, postPurchaseInvoice, type Document, type Organization } from "@atria/domain";

export function seedDocuments(org: string): Document[] {
  const mk = (id: string, number: string, date: string, counterparty: string, description: string, amount: number, paid: boolean): Document => ({
    id, organizationId: org, kind: "FZ", number, date, counterparty, description, amount, paid,
    entries: [...postPurchaseInvoice(amount), ...(paid ? postPayment(amount) : [])],
  });
  return [
    mk("seed-1", "FZ/01/2026", "2026-01-12", "Drukarnia Słowo", "Ulotki informacyjne", 123000, true),
    mk("seed-2", "FZ/02/2026", "2026-02-03", "Sala Wiejska sp. z o.o.", "Wynajem sali na warsztaty", 80000, false),
  ];
}

export const SAMPLE_ORG: Organization = {
  id: "org-przykladowa", name: "Fundacja Przykładowa", nip: "5260250274", krs: "0000123456", regime: "full", fiscalYear: 2026, example: true,
};

/** Przykładowe wpisy UEPiK: przychody i koszty w kategoriach załącznika 1, bez dekretów. */
export function seedUepikDocuments(org: string): Document[] {
  const mk = (id: string, number: string, date: string, counterparty: string, description: string, amount: number, uepik: Document["uepik"]): Document => ({
    id, organizationId: org, kind: uepik?.revenue ? "FS" : "FZ", number, date, counterparty, description, amount, paid: true, entries: [], uepik,
  });
  return [
    mk("seed-u1", "D/01/2026", "2026-01-15", "Gmina Przykładowa", "Dotacja na zajęcia dla seniorów", 1000000, { revenue: "nonpaid" }),
    mk("seed-u2", "S/01/2026", "2026-02-10", "Osoby prywatne", "Opłaty za warsztaty", 240000, { revenue: "paid" }),
    mk("seed-u3", "F/01/2026", "2026-02-12", "Drukarnia Słowo", "Materiały informacyjne", 123000, { cost: "deductible" }),
    mk("seed-u4", "F/02/2026", "2026-03-05", "Kawiarnia Pod Dębem", "Poczęstunek poza celami statutowymi", 18000, { cost: "nondeductible" }),
  ];
}

export const SAMPLE_UEPIK_ORG: Organization = {
  id: "org-przykladowa-uepik", name: "Stowarzyszenie Przykładowe (uproszczona ewidencja)", nip: "5260250274", krs: "0000654321", regime: "uepik", fiscalYear: 2026, example: true,
};
