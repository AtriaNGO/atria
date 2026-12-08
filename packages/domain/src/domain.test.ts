import { describe, expect, it } from "vitest";
import {
  DEFAULT_CHART, closingEntries, findNumberIssues, formatMoney, isBalanced, lineState, nextNumber, parseMoney, postContract, postOperation,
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
    expect(findNumberIssues(["1/2026", "2/2026", "2/2026", "5/2026"])).toEqual({ duplicates: ["2/2026"], gaps: [3, 4] });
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
