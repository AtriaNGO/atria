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
