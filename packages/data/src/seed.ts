import {
  calcDelegation, calcPayroll, postContract, postDelegation, postOperation, postPayment, postPurchaseInvoice, postReceipt, postSalesInvoice, postSplitPurchase, RATES_2026,
  type Application, type DocDraft, type Document, type Equipment, type Letter, type Organization, type Person, type Project,
} from "@atria/domain";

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
    mk("seed-u5", "D/02/2026", "2026-02-20", "Anna Darczyńca", "Darowizna na zajęcia dla seniorów", 50000, { revenue: "nonpaid", donation: true }),
    mk("seed-u3", "F/01/2026", "2026-02-12", "Drukarnia Słowo", "Materiały informacyjne", 123000, { cost: "deductible" }),
    mk("seed-u4", "F/02/2026", "2026-03-05", "Kawiarnia Pod Dębem", "Poczęstunek poza celami statutowymi", 18000, { cost: "nondeductible" }),
  ];
}

export const SAMPLE_UEPIK_ORG: Organization = {
  id: "org-przykladowa-uepik", name: "Stowarzyszenie Przykładowe (uproszczona ewidencja)", nip: "5260250274", krs: "0000654321", regime: "uepik", fiscalYear: 2026, example: true,
};

/** Komplet danych demo (wszystkie moduły). Wyłącznie fikcyjne dane; PESEL-e testowe z poprawną sumą kontrolną. */
export interface SeedBundle {
  documents: Document[]; projects: Project[]; applications: Application[]; people: Person[]; letters: Letter[]; equipment: Equipment[]; drafts: DocDraft[];
}

export function seedBundle(org: string, idp = "demo"): SeedBundle {
  const id = (x: string) => `${idp}-${x}`;
  const base = seedDocuments(org).map((d, i) => ({ ...d, id: id(`fz${i + 1}`) }));
  const projectId = id("proj1");
  const lines = [
    { id: id("l1"), name: "Zajęcia i warsztaty", plan: 4000000, base: 4000000 },
    { id: id("l2"), name: "Materiały i promocja", plan: 1500000, base: 1500000 },
    { id: id("l3"), name: "Obsługa projektu", plan: 1000000, base: 1000000 },
  ];
  const projects: Project[] = [{
    id: projectId, organizationId: org, name: "Aktywni razem", funder: "Gmina Przykładowa", grant: 6500000,
    start: "2026-01-01", end: "2026-12-31", shiftPercent: 10, shiftMode: "change", lines,
    indicators: [
      { id: id("i1"), name: "Uczestnicy zajęć", target: 40, achieved: 22 },
      { id: id("i2"), name: "Przeprowadzone warsztaty", target: 12, achieved: 5 },
    ],
    contributions: [
      { id: id("c1"), kind: "financial", description: "Wpłata członków na cele projektu", amount: 200000, date: "2026-02-20" },
      { id: id("c2"), kind: "personal", description: "Praca wolontariuszy przy warsztatach", amount: 150000, date: "2026-03-31" },
    ],
  }];
  const applications: Application[] = [
    { id: id("app1"), organizationId: org, name: "Aktywni razem", funder: "Gmina Przykładowa", amount: 6500000, status: "awarded", resultDate: "2025-12-15", projectId },
    { id: id("app2"), organizationId: org, name: "Cyfrowi seniorzy", funder: "Fundusz Lokalny", amount: 3000000, status: "submitted" },
    { id: id("app3"), organizationId: org, name: "Wakacje w ruchu", funder: "Urząd Marszałkowski", amount: 2500000, status: "draft" },
  ];
  const people: Person[] = [
    { id: id("p1"), organizationId: org, firstName: "Anna", lastName: "Wzorowa", pesel: "80010112340", birthDate: "1980-01-01", zus: "full" },
    { id: id("p2"), organizationId: org, firstName: "Jan", lastName: "Przykładowy", pesel: "02210112348", birthDate: "2002-01-01", zus: "exempt" },
  ];
  const letters: Letter[] = [
    { id: id("lt1"), organizationId: org, direction: "out", number: "BS/2026/1", date: "2026-01-20", party: "Gmina Przykładowa", subject: "Informacja o rozpoczęciu realizacji projektu" },
    { id: id("lt2"), organizationId: org, direction: "in", number: "WP/2026/1", date: "2026-02-05", party: "Urząd Skarbowy", subject: "Prośba o wyjaśnienia do deklaracji", replyDue: "2026-12-20", replied: false },
  ];
  const equipment: Equipment[] = [
    { id: id("eq1"), organizationId: org, kind: "W", number: "W/2026/1", name: "Projektor multimedialny", date: "2026-02-15", value: 249900, location: "Biuro", holder: "Anna Wzorowa", projectId },
    { id: id("eq2"), organizationId: org, kind: "ST", number: "ST/2026/1", name: "Laptop do prowadzenia biura", date: "2026-03-02", value: 420000, location: "Biuro", holder: "Anna Wzorowa" },
  ];

  const pr = calcPayroll({ type: "zlecenie", gross: 300000, zus: "full", under26: false, rates: RATES_2026 });
  const payroll = { personId: id("p1"), gross: pr.gross, employeeZus: pr.employeeZus, pit: pr.pit, employerZus: pr.employerZus, net: pr.net };
  const del = calcDelegation({ hours: 10, vehicle: "car", km: 120, meals: { breakfast: 0, lunch: 0, dinner: 0 }, tickets: 0, lodging: 0, other: 0 });
  const doc = (d: Partial<Document> & Pick<Document, "id" | "kind" | "number" | "date" | "counterparty" | "description" | "amount" | "entries">): Document =>
    ({ organizationId: org, paid: true, ...d, id: id(d.id) });
  const documents: Document[] = [
    ...base,
    doc({ id: "bo", kind: "BO", number: "BO/01/2026", date: "2026-01-01", counterparty: "—", description: "Bilans otwarcia", amount: 500000, entries: [{ debit: "130", credit: "800", amount: 500000 }] }),
    doc({ id: "wb1", kind: "WB", number: "WB/01/2026", date: "2026-01-28", counterparty: "Gmina Przykładowa", description: "Pierwsza transza dotacji", amount: 3000000, projectId, entries: postOperation({ kind: "dotacja", amount: 3000000 }) }),
    doc({ id: "wb2", kind: "WB", number: "WB/02/2026", date: "2026-02-18", counterparty: "Darczyńca prywatny", description: "Darowizna na cele statutowe", amount: 150000, entries: postOperation({ kind: "darowizna", amount: 150000 }) }),
    doc({ id: "fz3", kind: "FZ", number: "FZ/03/2026", date: "2026-03-10", counterparty: "Studio Aktywności s.c.", description: "Warsztaty ruchowe", amount: 1230000, projectId, lineId: lines[0]!.id, entries: [...postPurchaseInvoice(1230000), ...postPayment(1230000)] }),
    doc({ id: "fz4", kind: "FZ", number: "FZ/04/2026", date: "2026-03-18", counterparty: "Drukarnia Słowo", description: "Plakaty i ulotki projektu", amount: 369000, paid: false, dueDate: "2026-12-30", projectId, lineId: lines[1]!.id, entries: postSplitPurchase([{ account: "401-01", amount: 369000 }]) }),
    doc({ id: "fs1", kind: "FS", number: "FS/01/2026", date: "2026-04-05", counterparty: "Szkoła Podstawowa nr 1", description: "Zajęcia dla uczniów", amount: 400000, entries: [...postSalesInvoice(400000), ...postReceipt(400000)] }),
    doc({ id: "uz1", kind: "UZ", number: "UZ/01/2026", date: "2026-04-30", counterparty: "Anna Wzorowa", description: "Umowa zlecenia: prowadzenie zajęć", amount: pr.gross, projectId, lineId: lines[0]!.id, payroll, entries: postContract({ gross: pr.gross, employeeZus: pr.employeeZus, pit: pr.pit, employerZus: pr.employerZus }, true) }),
    doc({ id: "wb4", kind: "WB", number: "WB/04/2026", date: "2026-05-05", counterparty: "Bank", description: "Wypłata gotówki do kasy", amount: 50000, entries: postOperation({ kind: "doKasy", amount: 50000 }) }),
    doc({ id: "rk1", kind: "RK", number: "RK/05/2026", date: "2026-05-12", counterparty: "Sklep Biurowy", description: "Zakup artykułów biurowych", amount: 8500, entries: postOperation({ kind: "wydatek", amount: 8500 }, true) }),
    doc({ id: "wb3", kind: "WB", number: "WB/03/2026", date: "2026-05-31", counterparty: "Bank", description: "Opłata za prowadzenie rachunku", amount: 2500, entries: postOperation({ kind: "oplata", amount: 2500 }) }),
    doc({ id: "pk1", kind: "PK", number: "DL/2026/1", date: "2026-06-14", counterparty: "Anna Wzorowa", description: "Rozliczenie delegacji służbowej", amount: del.total, delegation: true, paid: false, entries: postDelegation(del.total) }),
  ];
  const drafts: DocDraft[] = [
    { id: `${idp}-dr1`, organizationId: org, template: "letter", name: "Podziękowanie dla darczyńcy", date: "2026-11-20", number: "BS/2026/3",
      vars: { miejscowosc: "Warszawa", data: "2026-11-20", adresat: "Pan Jan Hojny\nul. Szczodra 5\n00-001 Warszawa", temat: "Podziękowanie za darowiznę", podpis: "Ewa Prezes" },
      body: "Szanowny Panie,\n\ndziękujemy za wsparcie naszej działalności. Darowizna zostanie przeznaczona na zajęcia dla seniorów.\n\nZ poważaniem\nEwa Prezes", updatedAt: "2026-11-20T10:00:00.000Z" },
    { id: `${idp}-dr2`, organizationId: org, template: "resolution", name: "Uchwała o zatwierdzeniu sprawozdania", date: "2026-06-20", number: "1/2026",
      vars: { miejscowosc: "Warszawa", data: "2026-06-20", temat: "zatwierdzenia sprawozdania finansowego za 2025 rok", podpis: "Zarząd" },
      body: "UCHWAŁA nr 1/2026\n\nw sprawie: zatwierdzenia sprawozdania finansowego za 2025 rok\n\n§ 1. Zatwierdza się sprawozdanie finansowe.\n\n§ 2. Uchwała wchodzi w życie z dniem podjęcia.", updatedAt: "2026-06-20T10:00:00.000Z" },
  ];
  return { documents, projects, applications, people, letters, equipment, drafts };
}

/** UEPiK: wpisy + projekt, wniosek, osoba i wyposażenie (bez dekretów). */
export function seedUepikBundle(org: string, idp = "demo"): SeedBundle {
  const b = seedBundle(org, idp);
  const docs = seedUepikDocuments(org).map((d, i) => ({ ...d, id: `${idp}-u${i + 1}` }));
  return { ...b, documents: docs, equipment: b.equipment.slice(0, 1), people: b.people.slice(0, 1), projects: b.projects.map((p) => ({ ...p, contributions: [] })) };
}
