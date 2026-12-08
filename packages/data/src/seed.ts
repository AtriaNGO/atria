import {
  calcDelegation, calcPayroll, numberKey, postContract, postDelegation, postOperation, postPayment, postPurchaseInvoice, postReceipt, postSalesInvoice, postSplitPurchase, RATES_2026,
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

/** Wersja danych przykładowych. Podbij przy zmianie seeda: przykład otwarty wcześniej zostanie uzupełniony. */
export const SAMPLE_VERSION = 2;

export const SAMPLE_ORG: Organization = {
  id: "org-przykladowa", name: "Fundacja Przykładowa", nip: "5260250274", krs: "0000123456", regime: "full", fiscalYear: 2026, example: true, sampleVersion: SAMPLE_VERSION,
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
  id: "org-przykladowa-uepik", name: "Stowarzyszenie Przykładowe (uproszczona ewidencja)", nip: "5260250274", krs: "0000654321", regime: "uepik", fiscalYear: 2026, example: true, sampleVersion: SAMPLE_VERSION,
};

/** Komplet danych demo (wszystkie moduły). Wyłącznie fikcyjne dane; PESEL-e testowe z poprawną sumą kontrolną. */
export interface SeedBundle {
  documents: Document[]; projects: Project[]; applications: Application[]; people: Person[]; letters: Letter[]; equipment: Equipment[]; drafts: DocDraft[];
}

export function seedBundle(org: string, idp = "demo"): SeedBundle {
  const id = (x: string) => `${idp}-${x}`;
  const base = seedDocuments(org).map((d, i) => ({ ...d, id: id(`fz${i + 1}`) }));
  const projectId = id("proj1");
  const project2Id = id("proj2");
  const lines2 = [
    { id: id("l4"), name: "Sprzęt i oprogramowanie", plan: 1200000, base: 1200000 },
    { id: id("l5"), name: "Materiały szkoleniowe", plan: 400000, base: 400000 },
    { id: id("l6"), name: "Prowadzenie szkoleń", plan: 400000, base: 400000 },
  ];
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
  }, {
    id: project2Id, organizationId: org, name: "Senior w sieci", funder: "Fundacja Lokalna", grant: 2000000,
    start: "2026-08-01", end: "2027-01-31", shiftPercent: 10, shiftMode: "change", lines: lines2,
    indicators: [
      { id: id("i3"), name: "Przeszkoleni seniorzy", target: 30, achieved: 12 },
      { id: id("i4"), name: "Godziny szkoleń", target: 60, achieved: 34 },
    ],
    contributions: [
      { id: id("c3"), kind: "inkind", description: "Udostępnienie sali przez parafię", amount: 120000, date: "2026-09-10" },
      { id: id("c4"), kind: "personal", description: "Wolontariusze-trenerzy cyfrowi", amount: 240000, date: "2026-11-30" },
    ],
  }];
  const applications: Application[] = [
    { id: id("app1"), organizationId: org, name: "Aktywni razem", funder: "Gmina Przykładowa", amount: 6500000, status: "awarded", resultDate: "2025-12-15", projectId },
    { id: id("app2"), organizationId: org, name: "Cyfrowi seniorzy", funder: "Fundusz Lokalny", amount: 3000000, status: "submitted" },
    { id: id("app3"), organizationId: org, name: "Wakacje w ruchu", funder: "Urząd Marszałkowski", amount: 2500000, status: "draft" },
    { id: id("app4"), organizationId: org, name: "Senior w sieci", funder: "Fundacja Lokalna", amount: 2000000, status: "awarded", resultDate: "2026-07-20", projectId: project2Id },
    { id: id("app5"), organizationId: org, name: "Ekologiczne podwórko", funder: "Wojewódzki Fundusz Ochrony Środowiska", amount: 4500000, status: "rejected", resultDate: "2026-05-30" },
  ];
  const people: Person[] = [
    { id: id("p1"), organizationId: org, firstName: "Anna", lastName: "Wzorowa", pesel: "80010112340", birthDate: "1980-01-01", zus: "full" },
    { id: id("p2"), organizationId: org, firstName: "Jan", lastName: "Przykładowy", pesel: "02210112348", birthDate: "2002-01-01", zus: "exempt" },
    { id: id("p3"), organizationId: org, firstName: "Ewa", lastName: "Trenerka", pesel: "75052012345", birthDate: "1975-05-20", zus: "healthOnly" },
  ];
  const letters: Letter[] = [
    { id: id("lt1"), organizationId: org, direction: "out", number: "BS/2026/1", date: "2026-01-20", party: "Gmina Przykładowa", subject: "Informacja o rozpoczęciu realizacji projektu" },
    { id: id("lt2"), organizationId: org, direction: "in", number: "WP/2026/1", date: "2026-02-05", party: "Urząd Skarbowy", subject: "Prośba o wyjaśnienia do deklaracji", replyDue: "2026-12-20", replied: false },
    { id: id("lt3"), organizationId: org, direction: "out", number: "BS/2026/2", date: "2026-07-05", party: "Fundacja Lokalna", subject: "Wniosek o dofinansowanie projektu „Senior w sieci”" },
    { id: id("lt4"), organizationId: org, direction: "in", number: "WP/2026/2", date: "2026-08-20", party: "Fundacja Lokalna", subject: "Umowa dotacji do podpisu", replyDue: "2026-08-31", replied: true },
    { id: id("lt5"), organizationId: org, direction: "in", number: "WP/2026/3", date: "2026-11-28", party: "Gmina Przykładowa", subject: "Wezwanie do uzupełnienia sprawozdania częściowego", replyDue: "2026-12-11", replied: false },
    { id: id("lt6"), organizationId: org, direction: "out", number: "BS/2026/4", date: "2026-12-01", party: "Darczyńcy zbiórki mikołajkowej", subject: "Podziękowanie za udział w zbiórce" },
  ];
  const equipment: Equipment[] = [
    { id: id("eq1"), organizationId: org, kind: "W", number: "W/2026/1", name: "Projektor multimedialny", date: "2026-02-15", value: 249900, location: "Biuro", holder: "Anna Wzorowa", projectId },
    { id: id("eq2"), organizationId: org, kind: "ST", number: "ST/2026/1", name: "Laptop do prowadzenia biura", date: "2026-03-02", value: 420000, location: "Biuro", holder: "Anna Wzorowa" },
    { id: id("eq3"), organizationId: org, kind: "W", number: "W/2026/2", name: "Nagłośnienie przenośne", date: "2026-06-02", value: 189000, location: "Magazyn", holder: "Jan Przykładowy", projectId },
    { id: id("eq4"), organizationId: org, kind: "W", number: "W/2026/3", name: "Tablety do szkoleń (10 szt.)", date: "2026-09-15", value: 459600, location: "Sala szkoleniowa", holder: "Anna Wzorowa", projectId: project2Id },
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
    ...yearDocuments(org, id, { projectId, project2Id, l1: lines[0]!.id, l2: lines[1]!.id, l3: lines[2]!.id, l4: lines2[0]!.id, l5: lines2[1]!.id, l6: lines2[2]!.id, anna: id("p1"), jan: id("p2"), ewa: id("p3") }),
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
  return { ...b, documents: [...docs, ...yearUepik(org, idp, b)], equipment: b.equipment.slice(0, 2), people: b.people, projects: b.projects };
}

/** UEPiK przez cały rok: składki członkowskie, transze dotacji, darowizny, opłaty za zajęcia, koszty, rachunki do umów i delegacje. */
function yearUepik(org: string, idp: string, b: SeedBundle): Document[] {
  const out: Document[] = [];
  const seq = new Map<string, number>([["2026-01", 1], ["2026-02", 3], ["2026-03", 1]]);
  let i = 0;
  const add = (date: string, prefix: string, who: string, what: string, amount: number, uepik: NonNullable<Document["uepik"]>, extra: Partial<Document> = {}) => {
    const k = date.slice(0, 7); const n = (seq.get(k) ?? 0) + 1; seq.set(k, n);
    out.push({ id: `${idp}-uy${++i}`, organizationId: org, kind: uepik.revenue ? "FS" : "FZ", number: `${prefix}/${n}/${date.slice(5, 7)}/2026`, date, counterparty: who, description: what, amount, paid: true, entries: [], uepik, ...extra });
  };
  const [p1, p2] = b.projects;
  const anna = b.people[0]!, ewa = b.people[2] ?? b.people[0]!;
  for (let m = 1; m <= 11; m++) {
    const mm = String(m).padStart(2, "0");
    add(`2026-${mm}-10`, "SK", "Członkowie stowarzyszenia", `Składki członkowskie – ${mm}/2026`, 36000, { revenue: "nonpaid" });
    add(`2026-${mm}-28`, "F", "Biuro Rachunkowe Bilans", `Obsługa księgowa – ${mm}/2026`, 41000, { cost: "deductible" });
  }
  add("2026-04-14", "S", "Uczestnicy warsztatów", "Opłaty za warsztaty wiosenne", 180000, { revenue: "paid" });
  add("2026-05-06", "F", "Studio Aktywności s.c.", "Warsztaty ruchowe", 615000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[0]?.id });
  add("2026-05-26", "D", "Firma Dobra sp. z o.o.", "Darowizna firmowa", 300000, { revenue: "nonpaid", donation: true });
  add("2026-06-30", "D", "Gmina Przykładowa", "Druga transza dotacji", 2500000, { revenue: "nonpaid" }, { projectId: p1?.id });
  add("2026-07-03", "F", "Catering Smaczny", "Poczęstunek na pikniku", 132000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[2]?.id });
  add("2026-07-20", "F", "Kawiarnia Pod Dębem", "Spotkanie zarządu (koszt niestatutowy)", 9600, { cost: "nondeductible" });
  add("2026-08-25", "D", "Fundacja Lokalna", "Dotacja na projekt „Senior w sieci”", 2000000, { revenue: "nonpaid" }, { projectId: p2?.id });
  add("2026-09-01", "D", "Maria Szczodra", "Darowizna", 20000, { revenue: "nonpaid", donation: true });
  add("2026-09-15", "F", "Sklep Komputerowy Bit", "Tablety do szkoleń", 459600, { cost: "deductible" }, { projectId: p2?.id, lineId: p2?.lines[0]?.id });
  add("2026-09-18", "S", "Gminny Ośrodek Kultury", "Warsztaty dla dzieci (odpłatnie)", 250000, { revenue: "paid" });
  add("2026-10-01", "D", "Gmina Przykładowa", "Trzecia transza dotacji", 1000000, { revenue: "nonpaid" }, { projectId: p1?.id });
  add("2026-11-30", "P", "Bank", "Odsetki od środków na rachunku", 1240, { revenue: "other" });
  add("2026-12-01", "D", "Zbiórka mikołajkowa", "Darowizny ze zbiórki publicznej", 125000, { revenue: "nonpaid", donation: true });
  const bill = (date: string, who: typeof anna, what: string, input: Parameters<typeof calcPayroll>[0], projectId?: string, lineId?: string) => {
    const c = calcPayroll({ ...input, rates: RATES_2026 });
    add(date, "R", `${who.firstName} ${who.lastName}`, what, c.gross, { cost: "deductible" }, { kind: "UZ", projectId, lineId, payroll: { personId: who.id, gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus, net: c.net } });
  };
  bill("2026-06-26", anna, "Umowa zlecenia: prowadzenie zajęć – czerwiec", { type: "zlecenie", gross: 300000, zus: "full", under26: false }, p1?.id, p1?.lines[0]?.id);
  bill("2026-09-25", anna, "Umowa zlecenia: prowadzenie zajęć – wrzesień", { type: "zlecenie", gross: 300000, zus: "full", under26: false }, p1?.id, p1?.lines[0]?.id);
  bill("2026-10-27", ewa, "Umowa o dzieło: przygotowanie szkoleń cyfrowych", { type: "dzielo", gross: 240000, zus: "exempt", under26: false }, p2?.id, p2?.lines[2]?.id);
  const del = calcDelegation({ hours: 14, vehicle: "car", km: 210, meals: { breakfast: 0, lunch: 1, dinner: 0 }, tickets: 0, lodging: 0, other: 0 });
  add("2026-09-22", "DL", `${anna.firstName} ${anna.lastName}`, "Delegacja: spotkanie z partnerem w Lublinie", del.total, { cost: "deductible" }, { kind: "PK" });
  return out;
}

/** Pozostała część roku 2026 (do 5 grudnia): koszty co miesiąc, transze dotacji, darowizny, sprzedaż, rachunki do umów
 *  ze składkami i podatkiem, delegacje, kasa, odsetki, nierozliczone faktury (po terminie i przed terminem).
 *  Numery w numeracji miesięcznej z prefiksem rodzaju (np. FZ/3/06/2026), bez luk w nowych miesiącach. */
function yearDocuments(org: string, id: (x: string) => string, r: { projectId: string; project2Id: string; l1: string; l2: string; l3: string; l4: string; l5: string; l6: string; anna: string; jan: string; ewa: string }): Document[] {
  const out: Document[] = [];
  const seq = new Map<string, number>([["2026-01", 1], ["2026-02", 3], ["2026-03", 4], ["2026-04", 1], ["2026-05", 5], ["2026-06", 1]]);
  const num = (kind: string, date: string) => { const k = numberKey("monthly", "FZ", date); const n = (seq.get(k) ?? 0) + 1; seq.set(k, n); return `${kind}/${n}/${date.slice(5, 7)}/2026`; };
  let i = 0;
  const add = (d: Omit<Document, "id" | "organizationId" | "number" | "paid"> & { paid?: boolean }) => out.push({ organizationId: org, paid: true, ...d, id: id(`y${++i}`), number: num(d.kind, d.date) });
  const buy = (date: string, who: string, what: string, amount: number, o: { projectId?: string; lineId?: string; paid?: boolean; dueDate?: string } = {}) =>
    add({ kind: "FZ", date, counterparty: who, description: what, amount, ...o, paid: o.paid ?? true, entries: [...postPurchaseInvoice(amount), ...((o.paid ?? true) ? postPayment(amount) : [])] });
  const bank = (date: string, who: string, what: string, amount: number, kind: Parameters<typeof postOperation>[0]["kind"], projectId?: string) =>
    add({ kind: "WB", date, counterparty: who, description: what, amount, projectId, entries: postOperation({ kind, amount }) });
  const bill = (date: string, who: string, personId: string, what: string, input: Parameters<typeof calcPayroll>[0], o: { projectId?: string; lineId?: string }) => {
    const c = calcPayroll({ ...input, rates: RATES_2026 });
    add({ kind: "UZ", date, counterparty: who, description: what, amount: c.gross, ...o, payroll: { personId, gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus, net: c.net }, entries: postContract({ gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus }, true) });
    return c;
  };
  const taxes = (c: { employeeZus: number; employerZus: number; pit: number }, zusDate: string, pitDate: string) => {
    if (c.employeeZus + c.employerZus > 0) bank(zusDate, "ZUS", "Składki ZUS za rachunki", c.employeeZus + c.employerZus, "zus");
    if (c.pit > 0) bank(pitDate, "Urząd Skarbowy", "Zaliczka na PIT od rachunków", c.pit, "pit");
  };
  const fee = (date: string) => bank(date, "Bank", "Opłata za prowadzenie rachunku", 2500, "oplata");
  const anna = { type: "zlecenie" as const, gross: 300000, zus: "full" as const, under26: false };
  const aprilBill = calcPayroll({ ...anna, rates: RATES_2026 });

  fee("2026-01-31"); fee("2026-02-28"); fee("2026-03-31"); fee("2026-04-30");
  bank("2026-03-14", "Jan Hojny", "Darowizna na zajęcia dla seniorów", 50000, "darowizna");
  buy("2026-04-08", "Hurtownia Plastyk", "Materiały plastyczne na warsztaty", 85400, { projectId: r.projectId, lineId: r.l2 });
  taxes(aprilBill, "2026-05-15", "2026-05-20");
  buy("2026-05-20", "Studio Aktywności s.c.", "Warsztaty ruchowe – maj", 615000, { projectId: r.projectId, lineId: r.l1 });
  bank("2026-05-26", "Firma Dobra sp. z o.o.", "Darowizna firmowa na cele statutowe", 300000, "darowizna");
  buy("2026-06-10", "Catering Smaczny", "Poczęstunek na pikniku rodzinnym", 132000, { projectId: r.projectId, lineId: r.l3 });
  const jun = bill("2026-06-26", "Anna Wzorowa", r.anna, "Umowa zlecenia: prowadzenie zajęć – czerwiec", anna, { projectId: r.projectId, lineId: r.l1 });
  add({ kind: "FS", date: "2026-06-18", counterparty: "Gminny Ośrodek Kultury", description: "Warsztaty dla dzieci", amount: 250000, entries: [...postSalesInvoice(250000), ...postReceipt(250000)] });
  bank("2026-06-30", "Gmina Przykładowa", "Druga transza dotacji", 2500000, "dotacja", r.projectId);
  fee("2026-06-30");
  bank("2026-07-01", "Bank", "Wypłata gotówki do kasy", 30000, "doKasy");
  buy("2026-07-03", "Biuro Rachunkowe Bilans", "Obsługa księgowa, styczeń–czerwiec", 246000);
  add({ kind: "RK", date: "2026-07-14", counterparty: "Sklep Spożywczy", description: "Woda i napoje na zajęcia", amount: 6400, entries: postOperation({ kind: "wydatek", amount: 6400 }, true) });
  taxes(jun, "2026-07-15", "2026-07-20");
  const julJan = bill("2026-07-24", "Jan Przykładowy", r.jan, "Umowa zlecenia: opieka nad grupą na wycieczce", { type: "zlecenie", gross: 150000, zus: "exempt", under26: true }, { projectId: r.projectId, lineId: r.l1 });
  taxes(julJan, "2026-08-14", "2026-08-20");
  fee("2026-07-31");
  buy("2026-08-19", "Przewozy Lokalne", "Wynajem busa na wycieczkę", 98000, { projectId: r.projectId, lineId: r.l1 });
  bank("2026-08-25", "Fundacja Lokalna", "Dotacja na projekt „Senior w sieci”", 2000000, "dotacja", r.project2Id);
  fee("2026-08-31");
  bank("2026-09-01", "Maria Szczodra", "Darowizna", 20000, "darowizna");
  buy("2026-09-15", "Sklep Komputerowy Bit", "Tablety do szkoleń (10 szt.)", 459600, { projectId: r.project2Id, lineId: r.l4 });
  const sep = bill("2026-09-25", "Anna Wzorowa", r.anna, "Umowa zlecenia: prowadzenie zajęć – wrzesień", anna, { projectId: r.projectId, lineId: r.l1 });
  const delSep = calcDelegation({ hours: 14, vehicle: "car", km: 210, meals: { breakfast: 0, lunch: 1, dinner: 0 }, tickets: 0, lodging: 0, other: 0 });
  add({ kind: "PK", date: "2026-09-22", counterparty: "Jan Przykładowy", description: "Delegacja: spotkanie z partnerem w Lublinie", amount: delSep.total, delegation: true, entries: [...postDelegation(delSep.total), { debit: "234", credit: "130", amount: delSep.total }] });
  fee("2026-09-30");
  bank("2026-10-01", "Gmina Przykładowa", "Trzecia transza dotacji", 1000000, "dotacja", r.projectId);
  buy("2026-10-07", "Studio Aktywności s.c.", "Warsztaty ruchowe – październik", 615000, { projectId: r.projectId, lineId: r.l1 });
  taxes(sep, "2026-10-15", "2026-10-20");
  add({ kind: "RK", date: "2026-10-20", counterparty: "Poczta Polska", description: "Znaczki pocztowe", amount: 3200, entries: postOperation({ kind: "wydatek", amount: 3200 }, true) });
  const octEwa = bill("2026-10-27", "Ewa Trenerka", r.ewa, "Umowa o dzieło: przygotowanie szkoleń cyfrowych", { type: "dzielo", gross: 240000, zus: "exempt", under26: false }, { projectId: r.project2Id, lineId: r.l6 });
  buy("2026-10-28", "Drukarnia Słowo", "Broszury „Bezpiecznie w internecie”", 73800, { projectId: r.project2Id, lineId: r.l5 });
  fee("2026-10-31");
  taxes(octEwa, "2026-11-16", "2026-11-20");
  const delNov = calcDelegation({ hours: 30, km: 0, meals: { breakfast: 1, lunch: 0, dinner: 0 }, tickets: 18600, lodging: 24000, other: 0 });
  add({ kind: "PK", date: "2026-11-08", counterparty: "Anna Wzorowa", description: "Delegacja: konferencja organizacji pozarządowych w Krakowie", amount: delNov.total, delegation: true, entries: [...postDelegation(delNov.total), { debit: "234", credit: "130", amount: delNov.total }] });
  buy("2026-11-12", "Biuro Rachunkowe Bilans", "Obsługa księgowa, lipiec–grudzień", 246000, { paid: false, dueDate: "2026-12-12" });
  buy("2026-11-20", "Energia Plus", "Energia elektryczna – biuro", 41200, { paid: false, dueDate: "2026-11-30" });
  const nov = bill("2026-11-24", "Anna Wzorowa", r.anna, "Umowa zlecenia: prowadzenie zajęć – listopad", anna, { projectId: r.projectId, lineId: r.l1 });
  void nov; // składki i PIT za listopad płatne w grudniu: zostają jako zobowiązanie (227, 226)
  add({ kind: "FS", date: "2026-11-25", counterparty: "Szkoła Podstawowa nr 2", description: "Zajęcia ruchowe dla klas 1–3", amount: 180000, paid: false, dueDate: "2026-12-10", entries: postSalesInvoice(180000) });
  bank("2026-11-30", "Bank", "Odsetki od środków na rachunku", 1240, "odsetki");
  fee("2026-11-30");
  bank("2026-12-01", "Zbiórka mikołajkowa", "Darowizny ze zbiórki publicznej", 125000, "darowizna");
  buy("2026-12-02", "Sala Wiejska sp. z o.o.", "Wynajem sali – spotkanie świąteczne", 80000, { paid: false, dueDate: "2026-12-16" });
  return out;
}
