import { describe, expect, it } from "vitest";
import {
  DEFAULT_CHART, projectWarnings, nextBillNumber, nextContractNumber, HR_DOC_KINDS, buildHrDocument, budgetReport, closingEntries, findNumberIssues, formatMoney, isBalanced, lineState, nextNumber, parseMoney, postContract, postOperation,
  postPayment, postPurchaseInvoice, postSalesInvoice, postSplitPurchase, rzis, shiftRange, trialBalance, validateDocument, validateShifts,
} from "./index";

const bal = (e: Parameters<typeof trialBalance>[0]) => isBalanced(trialBalance(e, DEFAULT_CHART));

describe("money", () => {
  it("parsuje i formatuje po polsku", () => {
    expect(parseMoney("64 200,00")).toBe(6420000);
    expect(parseMoney("12,5")).toBe(1250);
    expect(parseMoney("abc")).toBeNull();
    expect(formatMoney(6420000)).toBe("64\u00a0200,00\u00a0zł");
    expect(formatMoney(-5)).toBe("−0,05\u00a0zł");
  });
});

describe("dekrety", () => {
  it("faktura i zapłata zerują 202", () => {
    const rows = trialBalance([...postPurchaseInvoice(123000), ...postPayment(123000)], DEFAULT_CHART);
    expect(isBalanced(rows)).toBe(true);
    const r = rows.find((x) => x.account === "202")!;
    expect(r.balanceDebit + r.balanceCredit).toBe(0);
  });
  it("pomija zerowe kwoty, dzieli fakturę na części", () => {
    expect(postPurchaseInvoice(0)).toEqual([]);
    expect(postSplitPurchase([{ account: "401-01", amount: 600 }, { account: "402-01", amount: 400 }])).toHaveLength(2);
  });
  it("UZ: netto = brutto − ZUS − PIT, wszystko się bilansuje", () => {
    const e = postContract({ gross: 100000, employeeZus: 13710, pit: 8000, employerZus: 16260 }, true);
    expect(e.find((x) => x.credit === "130")!.amount).toBe(100000 - 13710 - 8000);
    expect(bal(e)).toBe(true);
  });
  it("14 operacji daje poprawne konta", () => {
    expect(postOperation({ kind: "dotacja", amount: 100 })).toEqual([{ debit: "130", credit: "740", amount: 100 }]);
    expect(postOperation({ kind: "doKasy", amount: 100 })).toEqual([{ debit: "100", credit: "130", amount: 100 }]);
    expect(postOperation({ kind: "doKasy", amount: 100 }, true)).toEqual([]);
    expect(postOperation({ kind: "zwrot", amount: 100 })).toEqual([{ debit: "740", credit: "130", amount: 100 }]);
    expect(postOperation({ kind: "inne", amount: 100, account: "409", inflow: false })).toEqual([{ debit: "409", credit: "130", amount: 100 }]);
    expect(postOperation({ kind: "oplata", amount: 100 }, true)[0].credit).toBe("100");
  });
});

describe("numeracja", () => {
  it("następny numer = najwyższy w grupie + 1", () => {
    const ex = [{ kind: "FZ" as const, date: "2026-03-02", number: "1/03/2026" }, { kind: "FZ" as const, date: "2026-03-09", number: "2/03/2026" }];
    expect(nextNumber("monthly", "FZ", "2026-03-20", ex)).toBe("3/03/2026");
    expect(nextNumber("monthly", "FZ", "2026-04-01", ex)).toBe("1/04/2026");
    expect(nextNumber("byKind", "WB", "2026-04-01", [])).toBe("WB/1/2026");
  });
  it("wykrywa luki i duplikaty", () => {
    const d = (number: string, date = "2026-03-01") => ({ kind: "FZ" as const, date, number });
    expect(findNumberIssues([d("1/2026"), d("2/2026"), d("2/2026"), d("5/2026")], "continuous")).toEqual({ duplicates: ["2/2026"], gaps: ["2026#3", "2026#4"] });
    // w trybie miesięcznym kwiecień nie zasłania luk marca
    const m = [d("1/03/2026"), d("3/03/2026"), d("1/04/2026", "2026-04-02")];
    expect(findNumberIssues(m, "monthly").gaps).toEqual(["2026-03#2"]);
  });
});

describe("walidacja", () => {
  const base = { kind: "FZ" as const, date: "2026-03-01", number: "1/03/2026", counterparty: "X", invoiceNumber: "F1", entries: postPurchaseInvoice(100), fiscalYear: 2026, usedNumbers: [] };
  it("poprawny dokument bez błędów", () => expect(validateDocument(base).errors).toEqual([]));
  it("błędy blokujące", () => {
    const r = validateDocument({ ...base, date: "2025-03-01", number: "9/03/2026", usedNumbers: ["9/03/2026"], counterparty: "", entries: [] });
    expect(r.errors).toEqual(expect.arrayContaining(["date.outsideYear", "number.used", "counterparty.missing", "entries.empty"]));
  });
  it("ostrzeżenia: koszt > 3500 i miesiąc w numerze", () => {
    const r = validateDocument({ ...base, number: "1/05/2026", entries: postPurchaseInvoice(400000) });
    expect(r.warnings).toEqual(expect.arrayContaining(["cost.over3500", "number.monthMismatch"]));
  });
});

describe("budżet", () => {
  it("zakres przesunięć", () => {
    expect(shiftRange(100000, 10, "change")).toEqual({ min: 90000, max: 110000 });
    expect(shiftRange(100000, 10, "increase")).toEqual({ min: 0, max: 110000 });
    const r = shiftRange(100000, 10, "change");
    expect(lineState(120000, 100000, r, false)).toBe("overLimit");
    expect(lineState(105000, 100000, r, false)).toBe("withinShift");
  });
  it("suma po przesunięciach równa sumie planu", () => {
    expect(validateShifts([100, 200], [150, 150], [100, 100])).toBe(true);
    expect(validateShifts([100, 200], [150, 160], [100, 100])).toBe(false);
  });
});

describe("raporty", () => {
  const entries = [...postSalesInvoice(500000), ...postPurchaseInvoice(200000), ...postOperation({ kind: "dotacja", amount: 300000 })];
  it("RZiS i zamknięcie roku zerują wynik na 860", () => {
    const r = rzis(entries, DEFAULT_CHART);
    expect(r.result).toBe(600000);
    const closing = closingEntries(entries, DEFAULT_CHART);
    const after = trialBalance([...entries, ...closing], DEFAULT_CHART);
    expect(after.filter((x) => /^[47]/.test(x.account)).every((x) => x.balanceDebit + x.balanceCredit === 0)).toBe(true);
    expect(after.find((x) => x.account === "860")!.balanceCredit).toBe(600000);
  });
});

import { isValidNip } from "./index";
describe("NIP", () => {
  it("sprawdza sumę kontrolną", () => {
    expect(isValidNip("526-025-02-74")).toBe(true);
    expect(isValidNip("5260250275")).toBe(false);
    expect(isValidNip("123")).toBe(false);
  });
});

describe("zamknięcie roku – przypadki brzegowe", () => {
  it("zamyka 765, 870, zwrot większy od przychodu i korektę kosztu; 860 = wynik z RZiS", () => {
    const e = [
      ...postSalesInvoice(100000),
      { debit: "765", credit: "130", amount: 20000 },
      { debit: "870", credit: "227", amount: 5000 },
      ...postOperation({ kind: "zwrot", amount: 30000 }),
      { debit: "202", credit: "401-01", amount: 7000 },
    ];
    const r = rzis(e, DEFAULT_CHART);
    const after = trialBalance([...e, ...closingEntries(e, DEFAULT_CHART)], DEFAULT_CHART);
    expect(after.filter((x) => /^(4|7|870)/.test(x.account)).every((x) => x.balanceDebit + x.balanceCredit === 0)).toBe(true);
    const x860 = after.find((x) => x.account === "860")!;
    expect(x860.balanceCredit - x860.balanceDebit).toBe(r.result);
    expect(r.result).toBe(100000 - 20000 - 5000 - 30000 + 7000);
  });
  it("ostrzeżenie o miesiącu tylko dla numeracji miesięcznej", () => {
    const base = { kind: "FZ" as const, date: "2026-03-01", counterparty: "X", invoiceNumber: "F", entries: postPurchaseInvoice(100), fiscalYear: 2026, usedNumbers: [] };
    expect(validateDocument({ ...base, number: "FZ/12/2026" }).warnings).not.toContain("number.monthMismatch");
  });
  it("przesunięcia poza zakresem są odrzucane", () => {
    expect(validateShifts([100000], [100000], [0], [{ min: 90000, max: 110000 }])).toBe(true);
    expect(validateShifts([100000, 100000], [150000, 50000], [0, 0], [{ min: 90000, max: 110000 }, { min: 90000, max: 110000 }])).toBe(false);
  });
});

describe("raport budżetu", () => {
  it("wylicza wydatki, pozostało i stan pozycji", () => {
    const r = budgetReport([{ id: "a", name: "Sala", plan: 100000 }, { id: "b", name: "Druk", plan: 50000 }], 10, "change", [{ lineId: "a", amount: 105000 }, { lineId: "b", amount: 70000 }, { amount: 999 }]);
    expect(r[0]).toMatchObject({ spent: 105000, left: -5000, state: "withinShift" });
    expect(r[1].state).toBe("overLimit");
  });
});

import { autoDeadlines, deadlineStatus, settlements } from "./index";
describe("terminy i rozrachunki", () => {
  it("terminy ustawowe w roku następnym i terminy projektu (koniec + 30 / + 15 dni)", () => {
    const d = autoDeadlines(2026, [{ id: "p", name: "Projekt", end: "2026-12-31" }]);
    expect(d.find((x) => x.id === "report")!.date).toBe("2027-03-31");
    expect(d.find((x) => x.id === "rep-p")!.date).toBe("2027-01-30");
    expect(d.find((x) => x.id === "ret-p")!.date).toBe("2027-01-15");
    expect(d.map((x) => x.date)).toEqual([...d.map((x) => x.date)].sort());
  });
  it("status terminu", () => {
    expect(deadlineStatus("2026-01-01", "2026-02-01")).toBe("overdue");
    expect(deadlineStatus("2026-02-10", "2026-02-01")).toBe("soon");
    expect(deadlineStatus("2026-06-10", "2026-02-01")).toBe("later");
  });
  it("rozrachunki sumują nieopłacone per kontrahent", () => {
    const r = settlements([
      { kind: "FZ", counterparty: "A", amount: 100, paid: false }, { kind: "FZ", counterparty: "A", amount: 50, paid: false },
      { kind: "FZ", counterparty: "B", amount: 70, paid: true }, { kind: "FS", counterparty: "C", amount: 30, paid: false },
    ]);
    expect(r).toEqual([{ counterparty: "A", receivable: 0, payable: 150 }, { counterparty: "C", receivable: 30, payable: 0 }]);
  });
});

import { attentionItems, type Document, type Project } from "./index";
describe("do sprawdzenia", () => {
  const doc = (o: Partial<Document>): Document => ({ id: "x", organizationId: "o", kind: "FZ", number: "1/01/2026", date: "2026-01-10", counterparty: "A", description: "", amount: 100, paid: true, entries: [], ...o });
  const proj: Project = { id: "p", organizationId: "o", name: "Warsztaty", funder: "F", grant: 1000, start: "2026-01-01", end: "2026-12-31", shiftPercent: 10, shiftMode: "change", lines: [{ id: "l", name: "Sala", plan: 500 }] };
  it("wykrywa niezgodną sumę pozycji, dokument projektu bez pozycji i przekroczenie", () => {
    const r = attentionItems({ docs: [doc({ projectId: "p" }), doc({ id: "y", number: "2/01/2026", projectId: "p", lineId: "l", amount: 900 })], projects: [proj], fiscalYear: 2026, today: "2026-06-01" });
    const codes = r.map((x) => x.code);
    expect(codes).toEqual(expect.arrayContaining(["projectGrantMismatch", "projectDocNoLine", "projectOverLimit"]));
    expect(r[0].severity).toBe("bad");
  });
  it("zaległy termin i brak uwag dla poprawnych danych", () => {
    expect(attentionItems({ docs: [], projects: [], fiscalYear: 2025, today: "2026-04-01" }).some((x) => x.code === "overdueDeadline")).toBe(true);
    expect(attentionItems({ docs: [doc({})], projects: [], fiscalYear: 2026, today: "2026-06-01" })).toEqual([]);
  });
});

import { applicationSummary, canCreateProject } from "./index";
describe("wnioski grantowe", () => {
  it("podsumowuje po statusach i pozwala utworzyć projekt tylko z przyznanego bez projektu", () => {
    const r = applicationSummary([{ status: "awarded", amount: 100 }, { status: "awarded", amount: 50 }, { status: "draft", amount: 7 }]);
    expect(r.awarded).toEqual({ count: 2, sum: 150 });
    expect(r.rejected).toEqual({ count: 0, sum: 0 });
    expect(canCreateProject({ status: "awarded" })).toBe(true);
    expect(canCreateProject({ status: "awarded", projectId: "p" })).toBe(false);
    expect(canCreateProject({ status: "submitted" })).toBe(false);
  });
});

import { contributionSummary, indicatorState } from "./index";
describe("wskaźniki i wkład własny", () => {
  const per = { start: "2026-01-01", end: "2026-12-31" };
  it("stany wskaźnika", () => {
    expect(indicatorState({ id: "i", name: "x", target: 0, achieved: 0 }, per, "2026-06-01")).toBe("noValue");
    expect(indicatorState({ id: "i", name: "x", target: 10, achieved: 10 }, per, "2026-03-01")).toBe("done");
    expect(indicatorState({ id: "i", name: "x", target: 10, achieved: 8 }, per, "2027-01-10")).toBe("aboveMin");
    expect(indicatorState({ id: "i", name: "x", target: 10, achieved: 5 }, per, "2027-01-10")).toBe("belowAfterEnd");
    expect(indicatorState({ id: "i", name: "x", target: 10, achieved: 1 }, per, "2026-09-01")).toBe("atRisk");
    expect(indicatorState({ id: "i", name: "x", target: 10, achieved: 1 }, per, "2026-02-01")).toBe("inProgress");
  });
  it("wkład własny sumuje się wg rodzaju", () => {
    const r = contributionSummary([{ kind: "financial", amount: 100 }, { kind: "personal", amount: 40 }, { kind: "personal", amount: 10 }]);
    expect(r.byKind).toEqual({ financial: 100, personal: 50, inkind: 0 });
    expect(r.total).toBe(150);
  });
});

import { uepikIncome, uepikPeriod, uepikRows, validateUepikEntry } from "./index";
describe("UEPiK (załącznik 1)", () => {
  const d = (o: Partial<Document>): Document => ({ id: "x", organizationId: "o", kind: "FS", number: "1", date: "2026-01-10", counterparty: "A", description: "", amount: 100, paid: true, entries: [], uepik: {}, ...o });
  const docs = [
    d({ id: "1", number: "2", date: "2026-02-05", amount: 300, uepik: { revenue: "paid" } }),
    d({ id: "2", number: "1", date: "2026-01-10", amount: 1000, uepik: { revenue: "nonpaid" } }),
    d({ id: "3", number: "3", date: "2026-02-20", amount: 120, kind: "FZ", uepik: { cost: "deductible" } }),
    d({ id: "4", number: "4", date: "2026-02-21", amount: 30, kind: "FZ", uepik: { cost: "nondeductible" } }),
  ];
  it("wiersze w kolejności dat, kol. 10 = suma kol. 7–9", () => {
    const r = uepikRows(docs);
    expect(r.map((x) => x.lp)).toEqual([1, 2, 3, 4]);
    expect(r[0]).toMatchObject({ c7: 1000, c10: 1000 });
    expect(r[1]).toMatchObject({ c8: 300, c10: 300 });
    expect(r[2]).toMatchObject({ c11: 120, c10: 0 });
    expect(r[3]).toMatchObject({ c12: 30 });
  });
  it("razem w okresie i od początku roku, dochód = kol. 10 − kol. 11", () => {
    const { period, ytd } = uepikPeriod(uepikRows(docs), "2026-02");
    expect(period.c10).toBe(300);
    expect(ytd.c10).toBe(1300);
    expect(uepikIncome(ytd)).toBe(1180);
  });
  it("walidacja: dokładnie jedna kategoria, kwota dodatnia, rok obrotowy", () => {
    expect(validateUepikEntry({ date: "2026-03-01", number: "1", amount: 5, revenue: "paid" }, 2026)).toEqual([]);
    expect(validateUepikEntry({ date: "2025-03-01", number: "", amount: 0 }, 2026).sort()).toEqual(["amount", "category", "date", "number"]);
    expect(validateUepikEntry({ date: "2026-03-01", number: "1", amount: 5, revenue: "paid", cost: "deductible" }, 2026)).toEqual(["category"]);
  });
});

import { ageOn, belowMinHourly, birthDateFromPesel, calcPayroll, isValidPesel } from "./index";
describe("kadry: rachunki, PESEL", () => {
  it("wolontariat: netto = brutto, bez składek", () => {
    expect(calcPayroll({ type: "volunteer", gross: 100000, zus: "full", under26: false })).toMatchObject({ net: 100000, pit: 0, employeeZus: 0 });
  });
  it("zlecenie ze składkami: 1000 zł brutto", () => {
    const r = calcPayroll({ type: "zlecenie", gross: 100000, zus: "full", under26: false });
    expect(r.social).toBe(9760 + 1500); // 112,60 zł
    expect(r.health).toBe(Math.round(((100000 - 11260) * 9) / 100)); // 798,89 * 0,09 = 79,86
    expect(r.taxBase).toBe(71000); // koszty 20% od (brutto − składki społeczne): 709,92 -> 710 zł
    expect(r.pit).toBe(8500); // 12% z 710 zł = 85,20 -> 85 zł
    expect(r.net).toBe(100000 - r.employeeZus - r.pit);
    expect(r.employerZus).toBeGreaterThan(0);
  });
  it("tylko zdrowotna oraz ulga dla młodych zerują składki lub PIT", () => {
    const h = calcPayroll({ type: "zlecenie", gross: 100000, zus: "healthOnly", under26: false });
    expect([h.social, h.health, h.employerZus]).toEqual([0, 9000, 0]);
    expect(calcPayroll({ type: "zlecenie", gross: 100000, zus: "exempt", under26: true })).toMatchObject({ pit: 0, net: 100000 });
  });
  it("dzieło bez składek, ryczałt do 200 zł, koszty 50% przy prawach autorskich", () => {
    expect(calcPayroll({ type: "dzielo", gross: 10000, zus: "full", under26: false })).toMatchObject({ employeeZus: 0, pit: 1200 });
    expect(calcPayroll({ type: "dzielo", gross: 100000, zus: "full", under26: false, copyright: true }).taxBase).toBe(50000);
  });
  it("stawka godzinowa poniżej minimalnej", () => {
    expect(belowMinHourly(30000, 10)).toBe(true);
    expect(belowMinHourly(32000, 10)).toBe(false);
  });
  it("PESEL: suma kontrolna, data urodzenia, wiek", () => {
    expect(isValidPesel("44051401359")).toBe(true);
    expect(isValidPesel("44051401358")).toBe(false);
    expect(birthDateFromPesel("44051401359")).toBe("1944-05-14");
    expect(ageOn("2000-06-15", "2026-06-14")).toBe(25);
    expect(ageOn("2000-06-15", "2026-06-15")).toBe(26);
  });
});

import { allowanceFor, calcDelegation, postDelegation } from "./index";
describe("delegacje i kilometrówka", () => {
  it("dieta wg czasu podróży", () => {
    expect([allowanceFor(7, 4500), allowanceFor(10, 4500), allowanceFor(13, 4500)]).toEqual([0, 2250, 4500]);
    expect(allowanceFor(24 + 6, 4500)).toBe(4500 + 2250); // doba + reszta do 8 h
    expect(allowanceFor(48 + 10, 4500)).toBe(4500 * 3); // dwie doby + reszta > 8 h
  });
  it("posiłki pomniejszają dietę (nie poniżej zera), kilometrówka wg pojazdu", () => {
    const r = calcDelegation({ hours: 13, vehicle: "car", km: 100, meals: { breakfast: 1, lunch: 1, dinner: 0 }, tickets: 1000, lodging: 0, other: 0 });
    expect(r.mealDeduction).toBe(Math.round(0.75 * 4500));
    expect(r.allowance).toBe(4500 - r.mealDeduction);
    expect(r.mileage).toBe(11500);
    expect(r.total).toBe(r.allowance + 11500 + 1000);
    expect(calcDelegation({ hours: 9, km: 0, meals: { breakfast: 3, lunch: 3, dinner: 3 }, tickets: 0, lodging: 0, other: 0 }).allowance).toBe(0);
  });
  it("księguje Wn koszt / Ma 234", () => {
    expect(postDelegation(5000)).toEqual([{ debit: "409", credit: "234", amount: 5000 }]);
    expect(postDelegation(0)).toEqual([]);
  });
});

import { balanceSheet, reportIssues, DEFAULT_CHART as CH, postPurchaseInvoice as ppi, postPayment as ppay, closingEntries as ce } from "./index";
describe("sprawozdanie roczne: bilans", () => {
  it("bilansuje się przed i po zamknięciu roku", () => {
    const e = [...ppi(123000), ...ppay(123000), { debit: "130", credit: "740", amount: 500000 }];
    const before = balanceSheet(e, CH);
    expect(before.balanced).toBe(true);
    expect(before.openResult).toBe(500000 - 123000);
    expect(before.totalAssets).toBe(500000 - 123000);
    const after = balanceSheet([...e, ...ce(e, CH)], CH);
    expect(after.balanced).toBe(true);
    expect(after.openResult).toBe(0);
    expect(after.passives.find((l) => l.code === "A.I")!.amount).toBe(500000 - 123000);
  });
  it("zobowiązanie wobec dostawcy i kontrole kompletności", () => {
    const sheet = balanceSheet(ppi(1000), CH);
    expect(sheet.passives.find((l) => l.code === "B.I")!.amount).toBe(1000);
    const codes = reportIssues({ sheet, closed: false, hasEntries: true, krs: "", notes: "" }).map((x) => x.code);
    expect(codes).toEqual(["yearOpen", "noKrs", "noNotes"]);
    expect(reportIssues({ sheet, closed: true, hasEntries: true, krs: "1", notes: "x" })).toEqual([]);
  });
});

import { nextLetterNumber, letterReplyDeadlines, type Letter } from "./letters";
describe("rejestr pism", () => {
  const L = (o: Partial<Letter>): Letter => ({ id: "x", organizationId: "A", direction: "out", number: "BS/2026/1", date: "2026-01-02", party: "Urząd", subject: "Pismo", ...o });
  it("numeruje osobno wychodzące i przychodzące oraz osobno w każdym roku", () => {
    const ex = [L({ number: "BS/2026/1" }), L({ number: "BS/2026/4" }), L({ direction: "in", number: "WP/2026/2" })];
    expect(nextLetterNumber("out", "2026-05-01", ex)).toBe("BS/2026/5");
    expect(nextLetterNumber("in", "2026-05-01", ex)).toBe("WP/2026/3");
    expect(nextLetterNumber("out", "2027-01-05", ex)).toBe("BS/2027/1");
  });
  it("terminy odpowiedzi tylko dla nieodpowiedzianych pism przychodzących", () => {
    const d = letterReplyDeadlines([
      L({ direction: "in", number: "WP/2026/1", replyDue: "2026-03-01" }),
      L({ direction: "in", number: "WP/2026/2", replyDue: "2026-03-05", replied: true }),
      L({ direction: "out", replyDue: "2026-03-09" }),
    ], "2026-03-02");
    expect(d).toHaveLength(1);
    expect(d[0].overdue).toBe(true);
  });
});

describe("terminy płatności faktur", () => {
  it("faktura po terminie to pilna uwaga, bliska to ostrzeżenie, zapłacona nie liczy się", () => {
    const base = { organizationId: "A", kind: "FZ" as const, date: "2026-01-02", counterparty: "X", description: "", amount: 1000, entries: [] };
    const items = attentionItems({ docs: [
      { ...base, id: "1", number: "1/1", paid: false, dueDate: "2026-02-01" },
      { ...base, id: "2", number: "2/1", paid: false, dueDate: "2026-02-12" },
      { ...base, id: "3", number: "3/1", paid: true, dueDate: "2026-01-05" },
    ], projects: [], fiscalYear: 2026, today: "2026-02-10" });
    expect(items.find((x) => x.code === "invoiceOverdue")?.params.count).toBe(1);
    expect(items.find((x) => x.code === "invoiceDueSoon")?.params.count).toBe(1);
  });
});

describe("pisma na liście do zrobienia", () => {
  it("zaległa odpowiedź trafia do kontroli", () => {
    const l: Letter = { id: "l", organizationId: "A", direction: "in", number: "WP/2026/1", date: "2026-01-02", party: "Urząd", subject: "Wezwanie", replyDue: "2026-02-01" };
    const items = attentionItems({ docs: [], projects: [], letters: [l], fiscalYear: 2026, today: "2026-02-10" });
    expect(items.some((x) => x.code === "letterOverdue" && x.to === "/pisma")).toBe(true);
  });
});

import { escapeHtml, fillTemplate, toWordHtml, unfilledMarkers } from "./templates";
describe("wzory dokumentów", () => {
  it("podstawia znaczniki, a brakujące zostawia widoczne", () => {
    const out = fillTemplate("Dnia {{data}} {{organizacja}} {{temat}}", { data: "2026-03-01", organizacja: "Fundacja" });
    expect(out).toBe("Dnia 2026-03-01 Fundacja {{temat}}");
    expect(unfilledMarkers(out)).toEqual(["temat"]);
  });
  it("tekst użytkownika nie przechodzi jako HTML", () => {
    expect(escapeHtml(`<img src=x onerror="a()">&'`)).toBe("&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;");
    const html = toWordHtml("<b>", "a<script>x</script>\n\nb");
    expect(html).not.toContain("<script>");
    expect(html).toContain("<p>b</p>");
  });
});

import { equipmentTotals, nextEquipmentNumber, suggestEquipmentKind } from "./equipment";
describe("wyposażenie", () => {
  it("numeruje osobno wg rodzaju i roku, podpowiada rodzaj po wartości", () => {
    expect(nextEquipmentNumber("W", "2026-02-01", [{ kind: "W", number: "W/2026/3" }, { kind: "ST", number: "ST/2026/9" }])).toBe("W/2026/4");
    expect(nextEquipmentNumber("ST", "2027-02-01", [{ kind: "ST", number: "ST/2026/9" }])).toBe("ST/2027/1");
    expect(suggestEquipmentKind(350000)).toBe("W");
    expect(suggestEquipmentKind(350001)).toBe("ST");
  });
  it("sumy pomijają wycofane pozycje", () => {
    expect(equipmentTotals([{ kind: "W", value: 100 }, { kind: "W", value: 50, writtenOff: "2026-01-01" }, { kind: "ST", value: 400000 }])).toEqual({ W: 100, ST: 400000, WNiP: 0 });
  });
});

describe("dokumenty kadrowe", () => {
  const ctx = { org: { name: "Fundacja X", nip: "1234563218" }, person: { firstName: "Jan", lastName: "Nowak", pesel: "02070803628", birthDate: "2002-07-08" }, date: "2026-03-01" };
  it("uzupełnia dane osoby i organizacji, braki zostawia jako znaczniki", () => {
    const d = buildHrDocument("zlecenie", ctx).text;
    expect(d).toContain("Jan Nowak");
    expect(d).toContain("Fundacja X");
    expect(unfilledMarkers(d)).toContain("przedmiot");
    expect(HR_DOC_KINDS).toHaveLength(12);
  });
});

describe("numeracja umów i rachunków", () => {
  it("umowa: kolejny numer w roku, osobno dla rodzaju", () => {
    expect(nextContractNumber("zlecenie", "2026-03-01", [])).toBe("UZ/2026/1");
    expect(nextContractNumber("zlecenie", "2026-03-01", ["UZ/2026/1", "UZ/2026/7", "UD/2026/9"])).toBe("UZ/2026/8");
    expect(nextContractNumber("dzielo", "2027-01-05", ["UD/2026/9"])).toBe("UD/2027/1");
  });
  it("rachunek: kolejny numer w miesiącu", () => {
    expect(nextBillNumber("2026-03-15", ["2026/03/1", "2026/03/2", "2026/02/5"])).toBe("2026/03/3");
    expect(nextBillNumber("2026-04-01", ["2026/03/2"])).toBe("2026/04/1");
  });
});

describe("ostrzeżenia projektu", () => {
  const p = { grant: 100000, start: "2026-02-01", end: "2026-11-30" };
  it("wydatki ponad dotację, poza okresem i bez pozycji; faktury sprzedaży nie liczą się jako koszt", () => {
    const w = projectWarnings(p, [
      { kind: "FZ", date: "2026-01-15", amount: 90000, lineId: "a" },
      { kind: "FZ", date: "2026-03-01", amount: 20000 },
      { kind: "FS", date: "2026-03-01", amount: 999999, lineId: "a" },
    ]);
    expect(w.map((x) => x.code)).toEqual(["overGrant", "outsidePeriod", "unassignedLine"]);
    expect(projectWarnings(p, [{ kind: "FZ", date: "2026-03-01", amount: 500, lineId: "a" }])).toEqual([]);
  });
});

import { shiftFunds, budgetReport as _br } from "./index";
describe("przesunięcia środków", () => {
  const lines = [{ id: "a", name: "A", plan: 100000 }, { id: "b", name: "B", plan: 100000 }];
  it("przesuwa w zakresie 10% od kwoty z umowy i pamięta bazę", () => {
    const r = shiftFunds(lines, "a", "b", 10000, 10, "change") as { lines: typeof lines & { base?: number }[] };
    expect(r.lines.map((l) => l.plan)).toEqual([90000, 110000]);
    expect(shiftFunds(r.lines as never, "a", "b", 1, 10, "change")).toEqual({ error: "source" });
    expect(_br(r.lines as never, 10, "change", [])[1].state).toBe("afterShift");
  });
  it("odrzuca przekroczenie, tę samą pozycję i wydane środki", () => {
    expect(shiftFunds(lines, "a", "b", 10001, 10, "change")).toEqual({ error: "source" });
    expect(shiftFunds(lines, "a", "a", 1, 10, "change")).toEqual({ error: "same" });
    expect(shiftFunds(lines, "a", "b", 5000, 10, "change", { a: 98000 })).toEqual({ error: "source" });
  });
});

import { calcPayroll as _cp, calcDelegation as _cd, birthDateFromPesel as _bd } from "./index";
describe("poprawki z przeglądu kadrowej", () => {
  it("zwolnienie studenta tylko do 26 lat; 50% KUP tylko dla dzieła", () => {
    const base = { type: "zlecenie" as const, gross: 100000, zus: "exempt" as const, copyright: true, sickness: false };
    expect(_cp({ ...base, under26: true }).employeeZus).toBe(0);
    expect(_cp({ ...base, under26: false }).employeeZus).toBeGreaterThan(0);
    const z = _cp({ ...base, under26: false, zus: "full" }), z0 = _cp({ ...base, under26: false, zus: "full", copyright: false });
    expect(z.pit).toBe(z0.pit);
  });
  it("delegacja ignoruje wartości ujemne; PESEL z przyszłości odrzucony", () => {
    const r = _cd({ hours: 13, km: -5, vehicle: "car", tickets: -10, lodging: 0, other: 0, meals: { breakfast: -2, lunch: 0, dinner: 0 } } as never);
    expect(r.mealDeduction).toBe(0); expect(r.total).toBe(r.allowance);
    expect(_bd("44051401458")).toBe("1944-05-14");
  });
});

import { trialBalance as _tb, findNumberIssues as _fni, attentionItems as _ai, DEFAULT_CHART as _chart } from "./index";
describe("wydajność: rok z 1200 dokumentami", () => {
  it("ZOiS, kontrola numeracji i pulpit liczą się w rozsądnym czasie", () => {
    const docs = Array.from({ length: 1200 }, (_, i) => ({
      id: `d${i}`, organizationId: "o", kind: "FZ" as const, date: `2026-${String((i % 12) + 1).padStart(2, "0")}-15`, number: `${Math.floor(i / 12) + 1}/${String((i % 12) + 1).padStart(2, "0")}/2026`,
      counterparty: `K${i % 40}`, amount: 10000 + i, paid: i % 3 === 0, dueDate: "2026-12-31",
    }));
    const entries = docs.flatMap((d) => [{ debit: "401-01", credit: "202", amount: d.amount }, ...(d.paid ? [{ debit: "202", credit: "130", amount: d.amount }] : [])]);
    const t0 = performance.now();
    const rows = _tb(entries, _chart);
    _fni(docs as never, "monthly");
    _ai({ docs: docs as never, projects: [], letters: [], fiscalYear: 2026, today: "2026-12-08" });
    expect(performance.now() - t0).toBeLessThan(1000);
    expect(rows.reduce((s, r) => s + r.debit, 0)).toBe(rows.reduce((s, r) => s + r.credit, 0));
  });
});

describe("ulga dla młodych: limit roczny", () => {
  it("zwalnia z PIT tylko część mieszczącą się w limicie", async () => {
    const { calcPayroll, RATES_2026 } = await import("./payroll");
    const full = calcPayroll({ type: "zlecenie", gross: 100000, zus: "exempt", under26: true });
    expect(full.pit).toBe(0);
    const over = calcPayroll({ type: "zlecenie", gross: 100000, zus: "exempt", under26: true, youthUsed: RATES_2026.youthRelief - 40000 });
    expect(over.pit).toBeGreaterThan(0);
    const none = calcPayroll({ type: "zlecenie", gross: 100000, zus: "exempt", under26: true, youthUsed: RATES_2026.youthRelief });
    expect(none.pit).toBeGreaterThan(over.pit);
  });
});

describe("koszt projektu", () => {
  it("wpływ dotacji na wyciągu nie jest kosztem, opłata z wyciągu i faktura zakupu są", async () => {
    const { isProjectCost } = await import("./index");
    expect(isProjectCost({ kind: "WB", entries: [{ debit: "130" }] })).toBe(false);
    expect(isProjectCost({ kind: "WB", entries: [{ debit: "402-02" }] })).toBe(true);
    expect(isProjectCost({ kind: "FZ" })).toBe(true);
    expect(isProjectCost({ kind: "FS" })).toBe(false);
  });
});
