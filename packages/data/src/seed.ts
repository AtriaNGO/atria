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
export const SAMPLE_VERSION = 10;

export const SAMPLE_ORG: Organization = {
  id: "org-przykladowa", name: "Fundacja Przykładowa", nip: "5260250274", krs: "0000123456", regime: "full", fiscalYear: 2026, example: true, sampleVersion: SAMPLE_VERSION,
};

/** Przykładowe wpisy UEPiK: przychody i koszty w kategoriach załącznika 1, bez dekretów. */
export function seedUepikDocuments(org: string): Document[] {
  const mk = (id: string, number: string, date: string, counterparty: string, description: string, amount: number, uepik: Document["uepik"]): Document => ({
    id, organizationId: org, kind: uepik?.revenue ? "FS" : "FZ", number, date, counterparty, description, amount, paid: true, entries: [], uepik,
  });
  return [
    mk("seed-u1", "D/01/2026", "2026-01-15", "Gmina Przykładowa", "Dotacja na zajęcia dla seniorów – transza 1/12", 541600, { revenue: "nonpaid" }),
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
  const extra = moreProjects(org, id);
  const lines = [
    { id: id("l1"), name: "Zajęcia i warsztaty", plan: 4000000, base: 4000000 },
    { id: id("l2"), name: "Materiały i promocja", plan: 900000, base: 900000 },
    { id: id("l3"), name: "Obsługa projektu", plan: 600000, base: 600000 },
    { id: id("l7"), name: "Wycieczki i wyjazdy", plan: 600000, base: 600000 },
    { id: id("l8"), name: "Wyżywienie uczestników", plan: 400000, base: 400000 },
  ];
  const projects: Project[] = [{
    id: projectId, organizationId: org, name: "Aktywni razem", funder: "Gmina Przykładowa", grant: 6500000,
    start: "2026-01-01", end: "2026-12-31", shiftPercent: 10, shiftMode: "change", lines,
    indicators: [
      { id: id("i1"), name: "Uczestnicy zajęć", target: 40, achieved: 22 },
      { id: id("i2"), name: "Przeprowadzone warsztaty", target: 12, achieved: 9 },
      { id: id("i5"), name: "Wycieczki integracyjne", target: 2, achieved: 2 },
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
  }, ...extra.projects];
  const applications: Application[] = [
    { id: id("app1"), organizationId: org, name: "Aktywni razem", funder: "Gmina Przykładowa", amount: 6500000, status: "awarded", resultDate: "2025-12-15", projectId },
    { id: id("app2"), organizationId: org, name: "Cyfrowi seniorzy", funder: "Fundusz Lokalny", amount: 3000000, status: "submitted" },
    { id: id("app3"), organizationId: org, name: "Wakacje w ruchu", funder: "Urząd Marszałkowski", amount: 2500000, status: "awarded", resultDate: "2026-06-01", projectId: id("proj3") },
    { id: id("app6"), organizationId: org, name: "Kultura bez barier", funder: "Narodowy Instytut Wolności (PROO)", amount: 4000000, status: "awarded", resultDate: "2026-03-20", projectId: id("proj4") },
    { id: id("app7"), organizationId: org, name: "Sąsiedzka pomoc", funder: "Fundusz Lokalny", amount: 1800000, status: "submitted", resultDate: "2026-12-18" },
    { id: id("app8"), organizationId: org, name: "Zdrowy senior 2027", funder: "Gmina Przykładowa", amount: 5200000, status: "draft", resultDate: "2027-01-31" },
    { id: id("app9"), organizationId: org, name: "Mikrogranty na lato 2025", funder: "Fundusz Lokalny", amount: 900000, status: "awarded", resultDate: "2025-05-10" },
    { id: id("app4"), organizationId: org, name: "Senior w sieci", funder: "Fundacja Lokalna", amount: 2000000, status: "awarded", resultDate: "2026-07-20", projectId: project2Id },
    { id: id("app5"), organizationId: org, name: "Ekologiczne podwórko", funder: "Wojewódzki Fundusz Ochrony Środowiska", amount: 4500000, status: "rejected", resultDate: "2026-05-30" },
  ];
  const people: Person[] = [
    { id: id("p1"), organizationId: org, role: "Instruktorka zajęć ruchowych", firstName: "Anna", lastName: "Wzorowa", pesel: "80010112340", birthDate: "1980-01-01", zus: "full" },
    { id: id("p2"), organizationId: org, role: "Opiekun grup, wolontariusz", firstName: "Jan", lastName: "Przykładowy", pesel: "02210112348", birthDate: "2002-01-01", zus: "exempt" },
    { id: id("p3"), organizationId: org, role: "Trenerka kompetencji cyfrowych", firstName: "Ewa", lastName: "Trenerka", pesel: pesel("1975-05-20", 1234), birthDate: "1975-05-20", zus: "healthOnly" },
    { id: id("p4"), organizationId: org, role: "Koordynator projektów", firstName: "Piotr", lastName: "Koordynator", pesel: pesel("1988-09-14", 4561), birthDate: "1988-09-14", zus: "full" },
    { id: id("p5"), organizationId: org, role: "Wychowawczyni na wyjazdach", firstName: "Zofia", lastName: "Studentka", pesel: pesel("2004-03-08", 2382), birthDate: "2004-03-08", zus: "exempt" },
    { id: id("p6"), organizationId: org, role: "Animator czasu wolnego", firstName: "Tomasz", lastName: "Animator", pesel: pesel("1992-11-30", 7715), birthDate: "1992-11-30", zus: "healthOnly" },
    { id: id("p7"), organizationId: org, role: "Wolontariuszka", firstName: "Katarzyna", lastName: "Wolontariuszka", pesel: pesel("1968-02-17", 3420), birthDate: "1968-02-17", zus: "exempt" },
    { id: id("p8"), organizationId: org, role: "Uczestniczka, wolontariuszka (niepełnoletnia)", firstName: "Ola", lastName: "Uczennica", pesel: pesel("2010-06-21", 5502), birthDate: "2010-06-21", zus: "exempt", guardian: "Marta Uczennica (matka)" },
  ];
  const letters: Letter[] = [
    { id: id("lt1"), organizationId: org, direction: "out", number: "BS/2026/1", date: "2026-01-20", party: "Gmina Przykładowa", subject: "Informacja o rozpoczęciu realizacji projektu" },
    { id: id("lt2"), organizationId: org, direction: "in", number: "WP/2026/1", date: "2026-02-05", party: "Urząd Skarbowy", subject: "Prośba o wyjaśnienia do deklaracji", replyDue: "2026-12-20", replied: false },
    { id: id("lt3"), organizationId: org, direction: "out", number: "BS/2026/2", date: "2026-07-05", party: "Fundacja Lokalna", subject: "Wniosek o dofinansowanie projektu „Senior w sieci”" },
    { id: id("lt4"), organizationId: org, direction: "in", number: "WP/2026/2", date: "2026-08-20", party: "Fundacja Lokalna", subject: "Umowa dotacji do podpisu", replyDue: "2026-08-31", replied: true },
    { id: id("lt5"), organizationId: org, direction: "in", number: "WP/2026/3", date: "2026-11-28", party: "Gmina Przykładowa", subject: "Wezwanie do uzupełnienia sprawozdania częściowego", replyDue: "2026-12-11", replied: false },
    { id: id("lt6"), organizationId: org, direction: "out", number: "BS/2026/4", date: "2026-12-01", party: "Darczyńcy zbiórki mikołajkowej", subject: "Podziękowanie za udział w zbiórce" },
    { id: id("lt7"), organizationId: org, direction: "in", number: "WP/2026/4", date: "2026-03-20", party: "Narodowy Instytut Wolności", subject: "Decyzja o przyznaniu dotacji – „Kultura bez barier”", replyDue: "2026-04-03", replied: true, note: "Podpisano umowę 2 kwietnia" },
    { id: id("lt8"), organizationId: org, direction: "out", number: "BS/2026/6", date: "2026-09-30", party: "Urząd Marszałkowski", subject: "Sprawozdanie końcowe z projektu „Wakacje w ruchu”" },
    { id: id("lt9"), organizationId: org, direction: "in", number: "WP/2026/5", date: "2026-10-12", party: "Szkoła Podstawowa nr 2", subject: "Zaproszenie do współpracy przy zajęciach ruchowych", replyDue: "2026-10-26", replied: true },
    { id: id("lt10"), organizationId: org, direction: "in", number: "WP/2025/7", date: "2025-11-14", party: "Urząd Skarbowy", subject: "Informacja o terminie złożenia CIT-8 za 2025 rok" },
    { id: id("lt11"), organizationId: org, direction: "out", number: "BS/2025/9", date: "2025-12-10", party: "Gmina Przykładowa", subject: "Wniosek o dotację „Aktywni razem” na 2026 rok" },
  ];
  const equipment: Equipment[] = [
    { id: id("eq1"), organizationId: org, kind: "W", number: "W/2026/1", name: "Projektor multimedialny", date: "2026-02-15", value: 249900, location: "Biuro", holder: "Anna Wzorowa", projectId },
    { id: id("eq2"), organizationId: org, kind: "ST", number: "ST/2026/1", name: "Laptop do prowadzenia biura", date: "2026-03-02", value: 420000, location: "Biuro", holder: "Anna Wzorowa" },
    { id: id("eq3"), organizationId: org, kind: "W", number: "W/2026/2", name: "Nagłośnienie przenośne", date: "2026-06-02", value: 189000, location: "Magazyn", holder: "Jan Przykładowy", projectId },
    { id: id("eq4"), organizationId: org, kind: "W", number: "W/2026/3", name: "Tablety do szkoleń (10 szt.)", date: "2026-09-15", value: 459600, location: "Sala szkoleniowa", holder: "Anna Wzorowa", projectId: project2Id },
    { id: id("eq5"), organizationId: org, kind: "ST", number: "ST/2025/1", name: "Kserokopiarka wielofunkcyjna", date: "2025-03-10", value: 650000, location: "Biuro", holder: "Piotr Koordynator", documentNumber: "FZ/12/03/2025" },
    { id: id("eq6"), organizationId: org, kind: "W", number: "W/2025/1", name: "Stoły składane (6 szt.)", date: "2025-05-12", value: 72000, location: "Magazyn", holder: "Tomasz Animator" },
    { id: id("eq7"), organizationId: org, kind: "W", number: "W/2025/2", name: "Aparat fotograficzny z obiektywem", date: "2025-09-03", value: 245000, location: "Biuro", holder: "Anna Wzorowa" },
    { id: id("eq8"), organizationId: org, kind: "W", number: "W/2024/1", name: "Namiot imprezowy 3×6 m", date: "2024-06-01", value: 89000, location: "Magazyn", holder: "Tomasz Animator", writtenOff: "2026-04-15" },
    { id: id("eq9"), organizationId: org, kind: "W", number: "W/2026/4", name: "Nagłośnienie z tłumaczem PJM (zestaw)", date: "2026-05-10", value: 312000, location: "Sala szkoleniowa", holder: "Piotr Koordynator", projectId: id("proj4") },
  ];

  const pr = calcPayroll({ type: "zlecenie", gross: 300000, zus: "full", under26: false, rates: RATES_2026 });
  const payroll = { personId: id("p1"), gross: pr.gross, employeeZus: pr.employeeZus, pit: pr.pit, employerZus: pr.employerZus, net: pr.net };
  const del = calcDelegation({ hours: 10, vehicle: "car", km: 120, meals: { breakfast: 0, lunch: 0, dinner: 0 }, tickets: 0, lodging: 0, other: 0 });
  const doc = (d: Partial<Document> & Pick<Document, "id" | "kind" | "number" | "date" | "counterparty" | "description" | "amount" | "entries">): Document =>
    ({ organizationId: org, paid: true, ...d, id: id(d.id) });
  const documents: Document[] = [
    ...base,
    doc({ id: "bo", kind: "BO", number: "BO/01/2026", date: "2026-01-01", counterparty: "—", description: "Bilans otwarcia na podstawie zamknięcia roku 2025", amount: 2200000, entries: [
      { debit: "130", credit: "800", amount: 500000 }, { debit: "130", credit: "820", amount: 1020000 }, { debit: "100", credit: "820", amount: 30000 }, { debit: "011", credit: "800", amount: 650000 },
    ] }),
    doc({ id: "wb2", kind: "WB", number: "WB/02/2026", date: "2026-02-18", counterparty: "Darczyńca prywatny", description: "Darowizna na cele statutowe", amount: 150000, entries: postOperation({ kind: "darowizna", amount: 150000 }) }),
    doc({ id: "fz3", kind: "FZ", number: "FZ/03/2026", date: "2026-03-10", counterparty: "Studio Aktywności s.c.", description: "Warsztaty ruchowe – marzec", amount: 615000, projectId, lineId: lines[0]!.id, entries: [...postPurchaseInvoice(615000), ...postPayment(615000)] }),
    doc({ id: "fz4", kind: "FZ", number: "FZ/04/2026", date: "2026-03-18", counterparty: "Drukarnia Słowo", description: "Plakaty i ulotki projektu", amount: 369000, paid: false, dueDate: "2026-12-30", projectId, lineId: lines[1]!.id, entries: postSplitPurchase([{ account: "401-01", amount: 369000 }]) }),
    doc({ id: "fs1", kind: "FS", number: "FS/01/2026", date: "2026-04-05", counterparty: "Szkoła Podstawowa nr 1", description: "Zajęcia dla uczniów", amount: 400000, entries: [...postSalesInvoice(400000), ...postReceipt(400000)] }),
    doc({ id: "uz1", kind: "UZ", number: "UZ/01/2026", date: "2026-04-30", counterparty: "Anna Wzorowa", description: "Umowa zlecenia: prowadzenie zajęć", amount: pr.gross, projectId, lineId: lines[0]!.id, payroll, entries: postContract({ gross: pr.gross, employeeZus: pr.employeeZus, pit: pr.pit, employerZus: pr.employerZus }, true) }),
    doc({ id: "wb4", kind: "WB", number: "WB/04/2026", date: "2026-05-05", counterparty: "Bank", description: "Wypłata gotówki do kasy", amount: 50000, entries: postOperation({ kind: "doKasy", amount: 50000 }) }),
    doc({ id: "rk1", kind: "RK", number: "RK/05/2026", date: "2026-05-12", counterparty: "Sklep Biurowy", description: "Zakup artykułów biurowych", amount: 8500, entries: postOperation({ kind: "wydatek", amount: 8500 }, true) }),
    doc({ id: "wb3", kind: "WB", number: "WB/03/2026", date: "2026-05-31", counterparty: "Bank", description: "Opłata za prowadzenie rachunku", amount: 2500, entries: postOperation({ kind: "oplata", amount: 2500 }) }),
    doc({ id: "pk1", kind: "PK", number: "DL/2026/1", date: "2026-06-14", counterparty: "Anna Wzorowa", description: "Rozliczenie delegacji służbowej", amount: del.total, delegation: true, paid: false, entries: postDelegation(del.total) }),
    ...yearDocuments(org, id, { projectId, project2Id, l1: lines[0]!.id, l2: lines[1]!.id, l3: lines[2]!.id, l4: lines2[0]!.id, l5: lines2[1]!.id, l6: lines2[2]!.id, l7: lines[3]!.id, l8: lines[4]!.id, anna: id("p1"), jan: id("p2"), ewa: id("p3") }),
  ];
  documents.push(...extra.documents(documents, { p1: projectId, p2: project2Id, l1: lines[0]!.id, l2: lines[1]!.id, l3: lines[2]!.id, l4: lines2[0]!.id, l5: lines2[1]!.id, l6: lines2[2]!.id, l7: lines[3]!.id, l8: lines[4]!.id, piotr: id("p4"), tomasz: id("p6"), zofia: id("p5") }));
  const drafts: DocDraft[] = [
    { id: `${idp}-dr1`, organizationId: org, template: "letter", name: "Podziękowanie dla darczyńcy", date: "2026-11-20", number: "BS/2026/3",
      vars: { miejscowosc: "Warszawa", data: "2026-11-20", adresat: "Pan Jan Hojny\nul. Szczodra 5\n00-001 Warszawa", temat: "Podziękowanie za darowiznę", podpis: "Ewa Prezes" },
      body: "Szanowny Panie,\n\ndziękujemy za wsparcie naszej działalności. Darowizna zostanie przeznaczona na zajęcia dla seniorów.\n\nZ poważaniem\nEwa Prezes", updatedAt: "2026-11-20T10:00:00.000Z" },
    { id: `${idp}-dr2`, organizationId: org, template: "resolution", name: "Uchwała o zatwierdzeniu sprawozdania", date: "2026-06-20", number: "1/2026",
      vars: { miejscowosc: "Warszawa", data: "2026-06-20", temat: "zatwierdzenia sprawozdania finansowego za 2025 rok", podpis: "Zarząd" },
      body: "UCHWAŁA nr 1/2026\n\nw sprawie: zatwierdzenia sprawozdania finansowego za 2025 rok\n\n§ 1. Zatwierdza się sprawozdanie finansowe.\n\n§ 2. Uchwała wchodzi w życie z dniem podjęcia.", updatedAt: "2026-06-20T10:00:00.000Z" },
    { id: `${idp}-dr3`, organizationId: org, template: "volunteer", name: "Porozumienie – Katarzyna Wolontariuszka", date: "2026-03-01", number: "",
      vars: { miejscowosc: "Warszawa", data: "2026-03-01", osoba: "Katarzyna Wolontariuszka", temat: "wsparcie zajęć dla seniorów w okresie 1.03–31.12.2026", podpis: "Ewa Prezes" },
      body: "POROZUMIENIE WOLONTARIACKIE\n\nzawarte w dniu 01.03.2026 w Warszawie pomiędzy Fundacją Przykładową a Katarzyną Wolontariuszką.\n\n§ 1. Wolontariuszka pomaga w prowadzeniu zajęć ruchowych i w rejestracji uczestników.", updatedAt: "2026-03-01T09:00:00.000Z" },
    { id: `${idp}-dr4`, organizationId: org, template: "attendance", name: "Lista obecności – warsztaty ruchowe, listopad", date: "2026-11-14", number: "",
      vars: { miejscowosc: "Warszawa", data: "2026-11-14", temat: "Warsztaty ruchowe dla seniorów", osoba: "Anna Wzorowa", podpis: "Anna Wzorowa" },
      body: "LISTA OBECNOŚCI\n\nZajęcia: Warsztaty ruchowe dla seniorów\nData i miejsce: 14.11.2026, Warszawa\nProwadzący: Anna Wzorowa", updatedAt: "2026-11-14T16:00:00.000Z" },
    { id: `${idp}-dr5`, organizationId: org, template: "donation", name: "Potwierdzenie darowizny – Firma Dobra", date: "2026-05-27", number: "",
      vars: { miejscowosc: "Warszawa", data: "2026-05-27", adresat: "Firma Dobra sp. z o.o.", temat: "3 000,00 zł przelewem", podpis: "Ewa Prezes" },
      body: "POTWIERDZENIE OTRZYMANIA DAROWIZNY\n\nPotwierdzamy otrzymanie od Firmy Dobra sp. z o.o. darowizny w kwocie 3 000,00 zł. Serdecznie dziękujemy.", updatedAt: "2026-05-27T11:00:00.000Z" },
  ];
  const stage = stageProjects(org, id, documents);
  return { documents: [...documents, ...stage.documents], projects: [...projects, ...stage.projects], applications: [...applications, ...stage.applications], people: [...people, ...stage.people], letters: [...letters, ...stage.letters], equipment, drafts };
}

/** UEPiK: wpisy + projekt, wniosek, osoba i wyposażenie (bez dekretów). */
export function seedUepikBundle(org: string, idp = "demo"): SeedBundle {
  const b = seedBundle(org, idp);
  const docs = seedUepikDocuments(org).map((d, i) => ({ ...d, id: `${idp}-u${i + 1}` }));
  // Ewidencja uproszczona: mniejsza organizacja (dwa projekty, trzy osoby, wnioski bez projektów pełnej księgowości).
  const projects = b.projects.slice(0, 2);
  const keep = new Set(projects.map((p) => p.id));
  const applications = b.applications.filter((a) => !a.projectId || keep.has(a.projectId)).slice(0, 6);
  const small = { ...b, projects, applications, people: b.people.slice(0, 3), letters: b.letters.slice(0, 8) };
  return { ...small, documents: [...docs, ...yearUepik(org, idp, small)], equipment: b.equipment.slice(0, 2) };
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
  add("2026-01-03", "F", "Spółdzielnia Mieszkaniowa Centrum", "Czynsz za biuro i salę – 01/2026", 180000, { cost: "deductible" });
  add("2026-01-12", "F", "Energia Plus", "Energia elektryczna i ogrzewanie – 01/2026", 50000, { cost: "deductible" });
  add("2026-01-16", "F", "Instruktor Ruchu – Marek Zdrowy", "Zajęcia ruchowe dla seniorów – 01/2026", 200000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[0]?.id });
  for (let m = 2; m <= 12; m++) {
    const mm = String(m).padStart(2, "0");
    add(`2026-${mm}-05`, "D", "Gmina Przykładowa", `Dotacja na zajęcia dla seniorów – transza ${m}/12`, m === 12 ? 6500000 - 541600 * 11 : 541600, { revenue: "nonpaid" }, { projectId: p1?.id });
    if (m >= 8) add(`2026-${mm}-03`, "D", "Fundacja Lokalna", `Dotacja „Senior w sieci” – transza ${m - 7}/5`, 400000, { revenue: "nonpaid" }, { projectId: p2?.id });
    add(`2026-${mm}-03`, "F", "Spółdzielnia Mieszkaniowa Centrum", `Czynsz za biuro i salę – ${mm}/2026`, 180000, { cost: "deductible" });
    add(`2026-${mm}-${m === 12 ? "04" : "12"}`, "F", "Energia Plus", `Energia elektryczna i ogrzewanie – ${mm}/2026`, 32000 + (m <= 2 || m >= 11 ? 18000 : 0), { cost: "deductible" });
    add(`2026-${mm}-${m === 12 ? "05" : "16"}`, "F", "Instruktor Ruchu – Marek Zdrowy", `Zajęcia ruchowe dla seniorów – ${mm}/2026`, 200000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[0]?.id });
    if (m <= 11) add(`2026-${mm}-18`, "D", "Darczyńcy indywidualni", `Wpłaty darczyńców – ${mm}/2026`, 30000 + m * 2000, { revenue: "nonpaid", donation: true });
  }
  add("2026-04-14", "S", "Uczestnicy warsztatów", "Opłaty za warsztaty wiosenne", 180000, { revenue: "paid" });
  add("2026-05-06", "F", "Studio Aktywności s.c.", "Warsztaty ruchowe", 615000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[0]?.id });
  add("2026-05-26", "D", "Firma Dobra sp. z o.o.", "Darowizna firmowa", 300000, { revenue: "nonpaid", donation: true });
  add("2026-07-03", "F", "Catering Smaczny", "Poczęstunek na pikniku", 132000, { cost: "deductible" }, { projectId: p1?.id, lineId: p1?.lines[2]?.id });
  add("2026-07-20", "F", "Kawiarnia Pod Dębem", "Spotkanie zarządu (koszt niestatutowy)", 9600, { cost: "nondeductible" });
  add("2026-09-01", "D", "Maria Szczodra", "Darowizna", 20000, { revenue: "nonpaid", donation: true });
  add("2026-09-15", "F", "Sklep Komputerowy Bit", "Tablety do szkoleń", 459600, { cost: "deductible" }, { projectId: p2?.id, lineId: p2?.lines[0]?.id });
  add("2026-09-18", "S", "Gminny Ośrodek Kultury", "Warsztaty dla dzieci (odpłatnie)", 250000, { revenue: "paid" });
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
function yearDocuments(org: string, id: (x: string) => string, r: { projectId: string; project2Id: string; l1: string; l2: string; l3: string; l4: string; l5: string; l6: string; l7: string; l8: string; anna: string; jan: string; ewa: string }): Document[] {
  const out: Document[] = [];
  const seq = new Map<string, number>([["2026-01", 1], ["2026-02", 3], ["2026-03", 4], ["2026-04", 1], ["2026-05", 5], ["2026-06", 1]]);
  const num = (kind: string, date: string) => { const k = numberKey("monthly", "FZ", date); const n = (seq.get(k) ?? 0) + 1; seq.set(k, n); return `${kind}/${n}/${date.slice(5, 7)}/2026`; };
  let i = 0;
  const add = (d: Omit<Document, "id" | "organizationId" | "number" | "paid"> & { paid?: boolean; number?: string }) => out.push({ organizationId: org, paid: true, ...d, id: id(`y${++i}`), number: d.number ?? num(d.kind, d.date) });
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
  buy("2026-06-10", "Catering Smaczny", "Poczęstunek na pikniku rodzinnym (120 osób)", 132000, { projectId: r.projectId, lineId: r.l8 });
  const jun = bill("2026-06-26", "Anna Wzorowa", r.anna, "Umowa zlecenia: prowadzenie zajęć – czerwiec", anna, { projectId: r.projectId, lineId: r.l1 });
  add({ kind: "FS", date: "2026-06-18", counterparty: "Gminny Ośrodek Kultury", description: "Warsztaty dla dzieci", amount: 250000, entries: [...postSalesInvoice(250000), ...postReceipt(250000)] });
  fee("2026-06-30");
  bank("2026-07-01", "Bank", "Wypłata gotówki do kasy", 30000, "doKasy");
  buy("2026-07-03", "Biuro Rachunkowe Bilans", "Obsługa księgowa, styczeń–czerwiec", 246000);
  add({ kind: "RK", date: "2026-07-14", counterparty: "Sklep Spożywczy", description: "Woda i napoje na zajęcia", amount: 6400, entries: postOperation({ kind: "wydatek", amount: 6400 }, true) });
  taxes(jun, "2026-07-15", "2026-07-20");
  const julJan = bill("2026-07-24", "Jan Przykładowy", r.jan, "Umowa zlecenia: opieka nad grupą na wycieczce", { type: "zlecenie", gross: 150000, zus: "exempt", under26: true }, { projectId: r.projectId, lineId: r.l1 });
  taxes(julJan, "2026-08-14", "2026-08-20");
  fee("2026-07-31");
  buy("2026-08-19", "Przewozy Lokalne", "Wynajem busa na wycieczkę do Kazimierza Dolnego", 98000, { projectId: r.projectId, lineId: r.l7 });
  fee("2026-08-31");
  bank("2026-09-01", "Maria Szczodra", "Darowizna", 20000, "darowizna");
  buy("2026-08-28", "Sklep Komputerowy Bit", "Tablety do szkoleń (10 szt.)", 459600, { projectId: r.project2Id, lineId: r.l4 });
  const sep = bill("2026-09-25", "Anna Wzorowa", r.anna, "Umowa zlecenia: prowadzenie zajęć – wrzesień", anna, { projectId: r.projectId, lineId: r.l1 });
  const delSep = calcDelegation({ hours: 14, vehicle: "car", km: 210, meals: { breakfast: 0, lunch: 1, dinner: 0 }, tickets: 0, lodging: 0, other: 0 });
  add({ kind: "PK", number: "DL/2026/3", date: "2026-09-22", counterparty: "Jan Przykładowy", description: "Delegacja: spotkanie z partnerem w Lublinie", amount: delSep.total, delegation: true, entries: [...postDelegation(delSep.total), { debit: "234", credit: "130", amount: delSep.total }] });
  fee("2026-09-30");
  buy("2026-10-07", "Studio Aktywności s.c.", "Warsztaty ruchowe – październik", 615000, { projectId: r.projectId, lineId: r.l1 });
  taxes(sep, "2026-10-15", "2026-10-20");
  add({ kind: "RK", date: "2026-10-20", counterparty: "Poczta Polska", description: "Znaczki pocztowe", amount: 3200, entries: postOperation({ kind: "wydatek", amount: 3200 }, true) });
  const octEwa = bill("2026-10-27", "Ewa Trenerka", r.ewa, "Umowa o dzieło: przygotowanie szkoleń cyfrowych", { type: "dzielo", gross: 240000, zus: "exempt", under26: false }, { projectId: r.project2Id, lineId: r.l6 });
  buy("2026-10-28", "Drukarnia Słowo", "Broszury „Bezpiecznie w internecie”", 73800, { projectId: r.project2Id, lineId: r.l5 });
  fee("2026-10-31");
  taxes(octEwa, "2026-11-16", "2026-11-20");
  const delNov = calcDelegation({ hours: 30, km: 0, meals: { breakfast: 1, lunch: 0, dinner: 0 }, tickets: 18600, lodging: 24000, other: 0 });
  add({ kind: "PK", number: "DL/2026/5", date: "2026-11-08", counterparty: "Anna Wzorowa", description: "Delegacja: konferencja organizacji pozarządowych w Krakowie", amount: delNov.total, delegation: true, entries: [...postDelegation(delNov.total), { debit: "234", credit: "130", amount: delNov.total }] });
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

/** PESEL z poprawną sumą kontrolną dla daty urodzenia (dane fikcyjne). */
function pesel(birth: string, serial: number): string {
  const [y, m, d] = birth.split("-").map(Number) as [number, number, number];
  const mm = m + (y >= 2000 ? 20 : 0);
  const base = `${String(y % 100).padStart(2, "0")}${String(mm).padStart(2, "0")}${String(d).padStart(2, "0")}${String(serial).padStart(4, "0")}`;
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const sum = base.split("").reduce((s, c, i) => s + Number(c) * w[i]!, 0);
  return base + String((10 - (sum % 10)) % 10);
}

/** Dwa kolejne projekty (Wakacje w ruchu, Kultura bez barier) i dodatkowe faktury we wszystkich projektach.
 *  Numery nadawane po istniejących dokumentach danego miesiąca, bez kolizji. */
function moreProjects(org: string, id: (x: string) => string) {
  const p3 = id("proj3"), p4 = id("proj4");
  const L = (k: string, name: string, plan: number) => ({ id: id(k), name, plan, base: plan });
  const p3l = [L("l9", "Zakwaterowanie i wyżywienie na wyjeździe", 1400000), L("l10", "Transport", 500000), L("l11", "Opieka i animacja", 400000), L("l12", "Ubezpieczenie i materiały", 200000)];
  const p4l = [L("l13", "Koncerty i spektakle", 1600000), L("l14", "Tłumacz PJM i audiodeskrypcja", 900000), L("l15", "Transport uczestników", 600000), L("l16", "Promocja", 500000), L("l17", "Koordynacja", 400000)];
  const projects: Project[] = [
    { id: p3, organizationId: org, name: "Wakacje w ruchu", funder: "Urząd Marszałkowski", grant: 2500000, start: "2026-05-01", end: "2026-09-30", shiftPercent: 10, shiftMode: "change", lines: p3l,
      indicators: [{ id: id("i6"), name: "Uczestnicy wyjazdu", target: 30, achieved: 32 }, { id: id("i7"), name: "Dni wypoczynku", target: 10, achieved: 10 }],
      contributions: [{ id: id("c5"), kind: "financial", description: "Wpłaty rodziców na wyjazd", amount: 150000, date: "2026-07-10" }] },
    { id: p4, organizationId: org, name: "Kultura bez barier", funder: "Narodowy Instytut Wolności (PROO)", grant: 4000000, start: "2026-01-02", end: "2026-11-30", shiftPercent: 15, shiftMode: "change", lines: p4l,
      indicators: [{ id: id("i8"), name: "Wydarzenia kulturalne dostępne dla osób z niepełnosprawnościami", target: 6, achieved: 5 }, { id: id("i9"), name: "Uczestnicy z niepełnosprawnościami", target: 120, achieved: 86 }],
      contributions: [{ id: id("c6"), kind: "personal", description: "Wolontariusze – asystenci osób z niepełnosprawnościami", amount: 320000, date: "2026-09-19" }, { id: id("c7"), kind: "inkind", description: "Sala koncertowa udostępniona przez dom kultury", amount: 400000, date: "2026-09-19" }] },
  ];
  const documents = (existing: Document[], r: { p1: string; p2: string; l1: string; l2: string; l3: string; l4: string; l5: string; l6: string; l7: string; l8: string; piotr: string; tomasz: string; zofia: string }): Document[] => {
    const out: Document[] = [];
    const seq = new Map<string, number>();
    for (const d of existing) { const n = parseInt(d.number.replace(/^[A-Z]+\//, ""), 10); const k = d.date.slice(0, 7); if (Number.isFinite(n)) seq.set(k, Math.max(seq.get(k) ?? 0, n)); }
    const num = (kind: string, date: string) => { const k = date.slice(0, 7); const n = (seq.get(k) ?? 0) + 1; seq.set(k, n); return `${kind}/${n}/${date.slice(5, 7)}/2026`; };
    let i = 0;
    const add = (d: Omit<Document, "id" | "organizationId" | "number" | "paid"> & { paid?: boolean; number?: string }) => out.push({ organizationId: org, paid: true, ...d, id: id(`z${++i}`), number: d.number ?? num(d.kind, d.date) });
    const trip = (number: string, date: string, who: string, what: string, input: Parameters<typeof calcDelegation>[0], projectId?: string) => {
      const c = calcDelegation(input);
      add({ kind: "PK", number, date, counterparty: who, description: what, amount: c.total, delegation: true, projectId, entries: [...postDelegation(c.total), { debit: "234", credit: "130", amount: c.total }] });
    };
    const buy = (date: string, who: string, what: string, amount: number, projectId: string, lineId: string) =>
      add({ kind: "FZ", date, counterparty: who, description: what, amount, projectId, lineId, entries: [...postPurchaseInvoice(amount), ...postPayment(amount)] });
    const grant = (date: string, who: string, what: string, amount: number, projectId: string) => add({ kind: "WB", date, counterparty: who, description: what, amount, projectId, entries: postOperation({ kind: "dotacja", amount }) });
    const bill = (date: string, who: string, personId: string, what: string, input: Parameters<typeof calcPayroll>[0], projectId: string, lineId: string) => {
      const c = calcPayroll({ ...input, rates: RATES_2026 });
      add({ kind: "UZ", date, counterparty: who, description: what, amount: c.gross, projectId, lineId, payroll: { personId, gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus, net: c.net }, entries: postContract({ gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus }, true) });
      return c;
    };
    // Kultura bez barier
    buy("2026-04-20", "Drukarnia Słowo", "Plakaty i ulotki w druku powiększonym", 95000, p4, p4l[3]!.id);
    buy("2026-05-16", "Teatr Objazdowy Bajka", "Spektakl „Kot w butach” z audiodeskrypcją", 800000, p4, p4l[0]!.id);
    buy("2026-05-16", "Tłumacze PJM s.c.", "Tłumaczenie spektaklu na Polski Język Migowy", 220000, p4, p4l[1]!.id);
    buy("2026-05-16", "Przewozy Lokalne", "Dowóz uczestników na spektakl (bus z windą)", 140000, p4, p4l[2]!.id);
    buy("2026-08-30", "Agencja Social Media Plus", "Kampania promocyjna jesiennych koncertów", 180000, p4, p4l[3]!.id);
    buy("2026-09-19", "Kwartet Smyczkowy Harmonia", "Koncert „Muzyka bez barier”", 750000, p4, p4l[0]!.id);
    buy("2026-09-19", "Tłumacze PJM s.c.", "Tłumaczenie koncertu na PJM", 220000, p4, p4l[1]!.id);
    buy("2026-09-19", "Audiodeskrypcja Słyszę", "Audiodeskrypcja koncertu na żywo", 260000, p4, p4l[1]!.id);
    buy("2026-09-19", "Przewozy Lokalne", "Dowóz uczestników na koncert", 160000, p4, p4l[2]!.id);
    bill("2026-11-27", "Piotr Koordynator", r.piotr, "Umowa zlecenia: koordynacja projektu „Kultura bez barier”", { type: "zlecenie", gross: 300000, zus: "full", under26: false }, p4, p4l[4]!.id);
    // Przychody rozłożone na cały rok: miesięczne transze dotacji, składki członkowskie i drobne darowizny.
    const MONTHS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
    const tranche = (total: number, months: string[], day: string, who: string, what: string, projectId: string) => {
      const part = Math.floor(total / months.length / 100) * 100;
      months.forEach((m, k) => grant(`2026-${m}-${day}`, who, `${what} – transza ${k + 1}/${months.length}`, k === months.length - 1 ? total - part * (months.length - 1) : part, projectId));
    };
    tranche(6500000, MONTHS, "05", "Gmina Przykładowa", "Dotacja „Aktywni razem”", r.p1);
    tranche(4000000, MONTHS.slice(0, 11), "08", "Narodowy Instytut Wolności", "Dotacja PROO „Kultura bez barier”", p4);
    tranche(2000000, MONTHS.slice(7, 12), "03", "Fundacja Lokalna", "Dotacja „Senior w sieci”", r.p2);
    tranche(2500000, ["05", "06", "07", "08", "09"], "20", "Urząd Marszałkowski", "Dotacja „Wakacje w ruchu”", p3);
    for (const m of MONTHS) {
      add({ kind: "WB", date: `2026-${m}-${m === "12" ? "02" : "10"}`, counterparty: "Członkowie fundacji", description: `Składki członkowskie – ${m}/2026`, amount: 84000, entries: postOperation({ kind: "inne", amount: 84000, account: "701-01", inflow: true }) });
      // Stałe koszty biura i opłaty za zajęcia: co miesiąc, żeby obraz roku był równy.
      const own = (day: string, who: string, what: string, amount: number) => add({ kind: "FZ", date: `2026-${m}-${m === "12" && day > "05" ? "05" : day}`, counterparty: who, description: `${what} – ${m}/2026`, amount, entries: [...postPurchaseInvoice(amount), ...postPayment(amount)] });
      own("03", "Spółdzielnia Mieszkaniowa Centrum", "Czynsz za biuro i salę", 240000);
      own("12", "Energia Plus", "Energia elektryczna i ogrzewanie", 38000 + (["01", "02", "11", "12"].includes(m) ? 22000 : 0));
      own("14", "Telekom Lokalny", "Internet i telefon", 18000);
      if (m !== "07" && m !== "12") own("26", "Biuro Rachunkowe Bilans", "Bieżąca obsługa kadrowa", 60000);
      add({ kind: "FS", date: `2026-${m}-${m === "12" ? "04" : "22"}`, counterparty: "Uczestnicy zajęć", description: `Opłaty za zajęcia odpłatne – ${m}/2026`, amount: 220000 + Number(m) * 5000, entries: [...postSalesInvoice(220000 + Number(m) * 5000), ...postReceipt(220000 + Number(m) * 5000)] });
      if (m !== "12") add({ kind: "WB", date: `2026-${m}-18`, counterparty: "Darczyńcy indywidualni", description: `Wpłaty darczyńców przez stronę internetową – ${m}/2026`, amount: 45000 + Number(m) * 2500, entries: postOperation({ kind: "darowizna", amount: 45000 + Number(m) * 2500 }) });
    }
    // Wydarzenia sezonowe finansowane ze środków własnych (ferie, święta).
    add({ kind: "FZ", date: "2026-01-20", counterparty: "Hurtownia Plastyk", description: "Materiały na zajęcia w ferie zimowe", amount: 320000, entries: [...postPurchaseInvoice(320000), ...postPayment(320000)] });
    add({ kind: "FZ", date: "2026-02-09", counterparty: "Studio Aktywności s.c.", description: "Warsztaty w ferie zimowe dla dzieci", amount: 450000, entries: [...postPurchaseInvoice(450000), ...postPayment(450000)] });
    add({ kind: "FZ", date: "2026-12-03", counterparty: "Catering Smaczny", description: "Spotkanie świąteczne dla seniorów (60 osób)", amount: 350000, entries: [...postPurchaseInvoice(350000), ...postPayment(350000)] });
    add({ kind: "FZ", date: "2026-12-04", counterparty: "Hurtownia Spożywcza Sezam", description: "Paczki świąteczne dla seniorów", amount: 420000, entries: [...postPurchaseInvoice(420000), ...postPayment(420000)] });
    trip("DL/2026/2", "2026-05-15", "Piotr Koordynator", "Delegacja: spotkanie w Narodowym Instytucie Wolności, Warszawa", { hours: 11, vehicle: "car", km: 260, meals: { breakfast: 0, lunch: 0, dinner: 0 }, tickets: 0, lodging: 0, other: 3000 }, p4);
    trip("DL/2026/4", "2026-10-03", "Ewa Trenerka", "Delegacja: szkolenie trenerów cyfrowych, Lublin", { hours: 26, vehicle: "carSmall", km: 340, meals: { breakfast: 1, lunch: 1, dinner: 0 }, tickets: 0, lodging: 21000, other: 0 }, r.p2);
    // Wakacje w ruchu
    buy("2026-07-10", "Sklep Sportowy Gol", "Piłki, szarfy i sprzęt do gier terenowych", 128000, p3, p3l[3]!.id);
    buy("2026-07-15", "Ubezpieczenia Bezpieczni S.A.", "Ubezpieczenie NNW uczestników wyjazdu (32 osoby)", 36000, p3, p3l[3]!.id);
    buy("2026-07-20", "Autokary Turbo", "Przewóz uczestników na wyjazd i z powrotem", 480000, p3, p3l[1]!.id);
    buy("2026-06-18", "Ośrodek Wypoczynkowy Leśny Zakątek", "Zaliczka: zakwaterowanie i wyżywienie, 10 dni", 675000, p3, p3l[0]!.id);
    buy("2026-08-07", "Ośrodek Wypoczynkowy Leśny Zakątek", "Dopłata: zakwaterowanie i wyżywienie, 10 dni", 675000, p3, p3l[0]!.id);
    buy("2026-02-16", "Studio Aktywności s.c.", "Warsztaty ruchowe – luty", 615000, r.p1, r.l1);
    buy("2026-08-02", "Animacje Kolorowe", "Program animacyjny na wyjeździe", 210000, p3, p3l[2]!.id);
    bill("2026-08-05", "Tomasz Animator", r.tomasz, "Umowa zlecenia: opieka nad grupą na wyjeździe", { type: "zlecenie", gross: 120000, zus: "healthOnly", under26: false }, p3, p3l[2]!.id);
    bill("2026-08-05", "Zofia Studentka", r.zofia, "Umowa zlecenia: wychowawczyni na wyjeździe", { type: "zlecenie", gross: 100000, zus: "exempt", under26: true }, p3, p3l[2]!.id);
    // Aktywni razem i Senior w sieci: kolejne faktury w pozycjach
    buy("2026-04-24", "Piekarnia Sąsiedzka", "Poczęstunek na zajęciach – kwiecień", 18500, r.p1, r.l8);
    buy("2026-06-12", "Agencja Foto Kadr", "Sesja zdjęciowa i relacja z pikniku", 120000, r.p1, r.l2);
    buy("2026-09-12", "Muzeum Nadwiślańskie", "Bilety wstępu dla grupy seniorów", 42000, r.p1, r.l7);
    buy("2026-10-16", "Piekarnia Sąsiedzka", "Poczęstunek na zajęciach – październik", 18500, r.p1, r.l8);
    buy("2026-11-05", "Biuro Rachunkowe Bilans", "Rozliczenie finansowe projektu „Aktywni razem”", 150000, r.p1, r.l3);
    buy("2026-09-20", "Sklep Komputerowy Bit", "Router i drukarka do sali szkoleniowej", 89000, r.p2, r.l4);
    buy("2026-11-18", "Drukarnia Słowo", "Skrypty „Smartfon krok po kroku” (40 egz.)", 52000, r.p2, r.l5);
    buy("2026-11-26", "Cyberbezpieczni sp. z o.o.", "Szkolenie „Bezpiecznie w sieci” – trener zewnętrzny", 120000, r.p2, r.l6);
    return out;
  };
  return { projects, documents };
}

/** Pięć projektów na różnych etapach (przed startem, po starcie, w połowie, prawie gotowy, zakończony i rozliczony),
 *  wnioski do nich i kilka kolejnych, sześć osób z rachunkami. Numery dokumentów po istniejących w danym miesiącu. */
function stageProjects(org: string, id: (x: string) => string, existing: Document[]) {
  const seq = new Map<string, number>();
  for (const d of existing) { const n = parseInt(d.number.replace(/^[A-Z]+\//, ""), 10); const k = d.date.slice(0, 7); if (Number.isFinite(n)) seq.set(k, Math.max(seq.get(k) ?? 0, n)); }
  const num = (kind: string, date: string) => { const k = date.slice(0, 7); const n = (seq.get(k) ?? 0) + 1; seq.set(k, n); return `${kind}/${n}/${date.slice(5, 7)}/2026`; };
  const out: Document[] = [];
  let i = 0;
  const add = (d: Omit<Document, "id" | "organizationId" | "number" | "paid">) => out.push({ organizationId: org, paid: true, ...d, id: id(`s${++i}`), number: num(d.kind, d.date) });
  const buy = (date: string, who: string, what: string, amount: number, projectId?: string, lineId?: string) => add({ kind: "FZ", date, counterparty: who, description: what, amount, projectId, lineId, entries: [...postPurchaseInvoice(amount), ...postPayment(amount)] });
  const grant = (date: string, who: string, what: string, amount: number, projectId: string) => add({ kind: "WB", date, counterparty: who, description: what, amount, projectId, entries: postOperation({ kind: "dotacja", amount }) });
  const bill = (date: string, p: Person, what: string, input: Parameters<typeof calcPayroll>[0], projectId?: string, lineId?: string) => {
    const c = calcPayroll({ ...input, rates: RATES_2026 });
    add({ kind: "UZ", date, counterparty: `${p.firstName} ${p.lastName}`, description: what, amount: c.gross, projectId, lineId, payroll: { personId: p.id, gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus, net: c.net }, entries: postContract({ gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus }, true) });
    if (c.employeeZus + c.employerZus > 0) add({ kind: "WB", date: date.slice(0, 8) + "28", counterparty: "ZUS", description: `Składki ZUS: ${p.firstName} ${p.lastName}`, amount: c.employeeZus + c.employerZus, entries: postOperation({ kind: "zus", amount: c.employeeZus + c.employerZus }) });
    if (c.pit > 0) add({ kind: "WB", date: date.slice(0, 8) + "28", counterparty: "Urząd Skarbowy", description: `Zaliczka PIT: ${p.firstName} ${p.lastName}`, amount: c.pit, entries: postOperation({ kind: "pit", amount: c.pit }) });
  };
  const P = (k: string, firstName: string, lastName: string, birthDate: string, serial: number, zus: Person["zus"], role: string): Person => ({ id: id(k), organizationId: org, firstName, lastName, role, pesel: pesel(birthDate, serial), birthDate, zus });
  const people = [
    P("p9", "Barbara", "Koordynatorka", "1979-04-11", 3381, "full", "Koordynatorka wolontariatu"), P("p10", "Michał", "Reporter", "1990-07-02", 5513, "exempt", "Prowadzący warsztaty dziennikarskie"),
    P("p11", "Natalia", "Wolontariuszka", "1999-12-19", 2284, "exempt", "Wolontariuszka, asystentka seniorów"), P("p12", "Krzysztof", "Kierowca", "1965-08-25", 4419, "healthOnly", "Koordynator wycieczek, kierowca"),
    P("p13", "Agnieszka", "Psycholog", "1984-01-30", 6628, "full", "Psycholożka"), P("p14", "Weronika", "Studentka", "2005-10-05", 1846, "exempt", "Asystentka organizacji wydarzeń"),
  ];
  const [barbara, michal, , krzysztof, agnieszka, weronika] = people as [Person, Person, Person, Person, Person, Person];
  const L = (k: string, name: string, plan: number) => ({ id: id(k), name, plan, base: plan });
  const mk = (k: string, name: string, funder: string, grant: number, start: string, end: string, lines: ReturnType<typeof L>[], indicators: Project["indicators"], contributions: Project["contributions"] = []): Project =>
    ({ id: id(k), organizationId: org, name, funder, grant, start, end, shiftPercent: 10, shiftMode: "change", lines, indicators, contributions });
  const p5 = mk("proj5", "Zielone podwórko 2027", "Gmina Przykładowa", 3000000, "2027-03-01", "2027-10-31",
    [L("l20", "Nasadzenia i ogród", 1400000), L("l21", "Mała architektura", 900000), L("l22", "Warsztaty ekologiczne", 500000), L("l23", "Promocja", 200000)],
    [{ id: id("i10"), name: "Posadzone drzewa i krzewy", target: 120, achieved: 0 }, { id: id("i11"), name: "Uczestnicy warsztatów", target: 80, achieved: 0 }]);
  const p6 = mk("proj6", "Klub młodego reportera", "Fundacja Mediów Lokalnych", 1800000, "2026-10-01", "2027-06-30",
    [L("l24", "Warsztaty dziennikarskie", 900000), L("l25", "Sprzęt", 600000), L("l26", "Wydanie gazetki", 300000)],
    [{ id: id("i12"), name: "Uczestnicy klubu", target: 15, achieved: 12 }, { id: id("i13"), name: "Wydane numery gazetki", target: 4, achieved: 1 }]);
  const p7 = mk("proj7", "Akademia wolontariusza", "Narodowy Instytut Wolności (Korpus Solidarności)", 2400000, "2026-03-01", "2026-12-31",
    [L("l27", "Szkolenia wolontariuszy", 1000000), L("l28", "Ubezpieczenia NNW", 200000), L("l29", "Koordynacja", 800000), L("l30", "Materiały", 400000)],
    [{ id: id("i14"), name: "Przeszkoleni wolontariusze", target: 40, achieved: 27 }, { id: id("i15"), name: "Godziny wolontariatu", target: 2000, achieved: 1340 }],
    [{ id: id("c8"), kind: "personal", description: "Praca wolontariuszy przy wydarzeniach", amount: 480000, date: "2026-10-31" }]);
  const p8 = mk("proj8", "Lato z sąsiadami", "Gmina Przykładowa", 1200000, "2026-06-01", "2026-08-31",
    [L("l31", "Festyn sąsiedzki", 600000), L("l32", "Animacje dla dzieci", 350000), L("l33", "Nagłośnienie i scena", 250000)],
    [{ id: id("i16"), name: "Uczestnicy festynu", target: 300, achieved: 420 }, { id: id("i17"), name: "Wydarzenia plenerowe", target: 3, achieved: 3 }],
    [{ id: id("c9"), kind: "inkind", description: "Plac i scena udostępnione przez szkołę", amount: 150000, date: "2026-07-11" }]);
  const p9 = mk("proj9", "Senior na szlaku", "Urząd Marszałkowski", 3500000, "2026-04-01", "2027-03-31",
    [L("l34", "Wycieczki krajoznawcze", 1800000), L("l35", "Przewodnicy", 700000), L("l36", "Ubezpieczenie", 200000), L("l37", "Koordynacja", 800000)],
    [{ id: id("i18"), name: "Wycieczki", target: 10, achieved: 4 }, { id: id("i19"), name: "Uczestnicy 60+", target: 150, achieved: 64 }]);
  const projects = [p5, p6, p7, p8, p9];
  const ln = (p: Project, n: number) => p.lines[n]!.id;
  // Akademia wolontariusza (w trakcie, ok. 65%)
  for (const m of ["03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]) grant(`2026-${m}-04`, "Narodowy Instytut Wolności", `Korpus Solidarności „Akademia wolontariusza” – transza ${Number(m) - 2}/10`, 240000, p7.id);
  buy("2026-03-12", "Ubezpieczenia Bezpieczni S.A.", "Ubezpieczenie NNW wolontariuszy (40 osób)", 145000, p7.id, ln(p7, 1));
  buy("2026-04-17", "Centrum Szkoleń Społecznych", "Szkolenie wprowadzające dla wolontariuszy", 260000, p7.id, ln(p7, 0));
  buy("2026-04-22", "Drukarnia Słowo", "Podręcznik wolontariusza (60 egz.)", 120000, p7.id, ln(p7, 3));
  bill("2026-05-27", barbara, "Umowa zlecenia: koordynacja wolontariatu – maj", { type: "zlecenie", gross: 150000, zus: "full", under26: false }, p7.id, ln(p7, 2));
  buy("2026-06-19", "Centrum Szkoleń Społecznych", "Szkolenie: pierwsza pomoc dla wolontariuszy", 240000, p7.id, ln(p7, 0));
  bill("2026-08-26", barbara, "Umowa zlecenia: koordynacja wolontariatu – sierpień", { type: "zlecenie", gross: 150000, zus: "full", under26: false }, p7.id, ln(p7, 2));
  buy("2026-09-11", "Centrum Szkoleń Społecznych", "Szkolenie: komunikacja z osobami starszymi", 260000, p7.id, ln(p7, 0));
  buy("2026-10-09", "Hurtownia Plastyk", "Koszulki i identyfikatory wolontariuszy", 90000, p7.id, ln(p7, 3));
  bill("2026-11-25", barbara, "Umowa zlecenia: koordynacja wolontariatu – listopad", { type: "zlecenie", gross: 150000, zus: "full", under26: false }, p7.id, ln(p7, 2));
  // Senior na szlaku (w trakcie, ok. 35%)
  grant("2026-04-08", "Urząd Marszałkowski", "Dotacja „Senior na szlaku” – I transza (50%)", 1750000, p9.id);
  buy("2026-04-30", "Ubezpieczenia Bezpieczni S.A.", "Ubezpieczenie NNW uczestników wycieczek", 60000, p9.id, ln(p9, 2));
  buy("2026-05-22", "Autokary Turbo", "Wycieczka: Kazimierz Dolny (autokar i bilety)", 420000, p9.id, ln(p9, 0));
  buy("2026-06-18", "Koło Przewodników PTTK", "Przewodnik: Puszcza Kampinoska", 150000, p9.id, ln(p9, 1));
  buy("2026-09-10", "Autokary Turbo", "Wycieczka: Sandomierz (autokar i bilety)", 380000, p9.id, ln(p9, 0));
  grant("2026-10-06", "Urząd Marszałkowski", "Dotacja „Senior na szlaku” – II transza (30%)", 1050000, p9.id);
  bill("2026-10-28", krzysztof, "Umowa zlecenia: koordynacja wycieczek", { type: "zlecenie", gross: 200000, zus: "healthOnly", under26: false }, p9.id, ln(p9, 3));
  // Lato z sąsiadami (zakończony i rozliczony, ok. 99%)
  grant("2026-06-05", "Gmina Przykładowa", "Dotacja „Lato z sąsiadami”", 1200000, p8.id);
  buy("2026-07-11", "Catering Smaczny", "Festyn sąsiedzki: poczęstunek dla 400 osób", 590000, p8.id, ln(p8, 0));
  buy("2026-07-11", "Animacje Kolorowe", "Animacje i dmuchańce dla dzieci", 345000, p8.id, ln(p8, 1));
  buy("2026-07-11", "Scena i Dźwięk s.c.", "Scena, nagłośnienie i obsługa techniczna", 248000, p8.id, ln(p8, 2));
  // Klub młodego reportera (po starcie, ok. 20%)
  grant("2026-10-02", "Fundacja Mediów Lokalnych", "Dotacja „Klub młodego reportera” – I transza", 900000, p6.id);
  buy("2026-10-20", "Sklep Foto-Audio", "Dyktafony i aparat dla klubu", 180000, p6.id, ln(p6, 1));
  bill("2026-11-13", michal, "Umowa o dzieło: cykl warsztatów dziennikarskich", { type: "dzielo", gross: 120000, zus: "exempt", under26: false }, p6.id, ln(p6, 0));
  buy("2026-11-27", "Drukarnia Słowo", "Druk gazetki „Nasze podwórko” nr 1", 40000, p6.id, ln(p6, 2));
  // Bez projektu: wsparcie psychologiczne i pomoc przy festynie
  bill("2026-06-24", agnieszka, "Umowa o dzieło: warsztaty wsparcia dla opiekunów seniorów", { type: "dzielo", gross: 90000, zus: "exempt", under26: false });
  bill("2026-07-30", weronika, "Umowa zlecenia: pomoc w organizacji festynu", { type: "zlecenie", gross: 80000, zus: "exempt", under26: true });
  // Kasa: drobne wydatki co kwartał
  for (const [date, what, amount] of [["2026-03-20", "Kawa i herbata na spotkania", 6800], ["2026-06-09", "Materiały plastyczne na zajęcia", 9400], ["2026-09-16", "Bilety komunikacji miejskiej dla wolontariuszy", 5200], ["2026-11-19", "Artykuły papiernicze", 7300]] as const)
    add({ kind: "RK", date, counterparty: "Zakupy gotówkowe", description: what, amount, entries: postOperation({ kind: "wydatek", amount }, true) });
  const A = (k: string, name: string, funder: string, amount: number, status: Application["status"], resultDate?: string, projectId?: string): Application => ({ id: id(k), organizationId: org, name, funder, amount, status, resultDate, projectId });
  const applications = [
    A("app10", "Zielone podwórko 2027", "Gmina Przykładowa", 3000000, "awarded", "2026-11-20", p5.id),
    A("app11", "Klub młodego reportera", "Fundacja Mediów Lokalnych", 1800000, "awarded", "2026-09-15", p6.id),
    A("app12", "Akademia wolontariusza", "Narodowy Instytut Wolności (Korpus Solidarności)", 2400000, "awarded", "2026-02-20", p7.id),
    A("app13", "Lato z sąsiadami", "Gmina Przykładowa", 1200000, "awarded", "2026-05-10", p8.id),
    A("app14", "Senior na szlaku", "Urząd Marszałkowski", 3500000, "awarded", "2026-03-25", p9.id),
    A("app15", "Cyfrowa szkoła seniora", "Fundusz Lokalny", 2200000, "submitted", "2027-01-15"),
    A("app16", "Festiwal sąsiedzki", "Ministerstwo Kultury", 1500000, "rejected", "2026-06-30"),
    A("app17", "Teatr w każdej wsi", "Narodowe Centrum Kultury", 3800000, "draft", "2027-02-28"),
    A("app18", "Sport dla każdego", "Gmina Przykładowa", 900000, "submitted", "2026-12-30"),
  ];
  const letters: Letter[] = [
    { id: id("lt12"), organizationId: org, direction: "in", number: "WP/2026/6", date: "2026-11-20", party: "Gmina Przykładowa", subject: "Informacja o przyznaniu dotacji „Zielone podwórko 2027”", replyDue: "2026-12-15", replied: false, note: "Przygotować umowę i harmonogram" },
    { id: id("lt13"), organizationId: org, direction: "out", number: "BS/2026/7", date: "2026-09-25", party: "Gmina Przykładowa", subject: "Sprawozdanie końcowe z projektu „Lato z sąsiadami”" },
    { id: id("lt14"), organizationId: org, direction: "out", number: "BS/2026/8", date: "2026-10-03", party: "Fundacja Mediów Lokalnych", subject: "Podpisana umowa dotacji „Klub młodego reportera”" },
  ];
  return { projects, documents: out, applications, people, letters };
}
