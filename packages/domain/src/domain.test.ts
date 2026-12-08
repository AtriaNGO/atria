import { describe, expect, it } from "vitest";
import { DEFAULT_CHART, formatMoney, isBalanced, parseMoney, postPayment, postPurchaseInvoice, trialBalance } from "./index";

describe("money", () => {
  it("parsuje i formatuje po polsku", () => {
    expect(parseMoney("64 200,00")).toBe(6420000);
    expect(parseMoney("12,5")).toBe(1250);
    expect(parseMoney("abc")).toBeNull();
    expect(formatMoney(6420000)).toBe("64\u00a0200,00\u00a0zł");
    expect(formatMoney(-5)).toBe("−0,05\u00a0zł");
  });
});

describe("ledger", () => {
  it("faktura i zapłata zerują rozrachunek 202, ZOiS się bilansuje", () => {
    const entries = [...postPurchaseInvoice(123000), ...postPayment(123000)];
    const rows = trialBalance(entries, DEFAULT_CHART);
    expect(isBalanced(rows)).toBe(true);
    const r202 = rows.find((r) => r.account === "202")!;
    expect(r202.balanceDebit + r202.balanceCredit).toBe(0);
    expect(rows.find((r) => r.account === "130")!.balanceCredit).toBe(123000);
  });
  it("pomija zerowe kwoty", () => {
    expect(postPurchaseInvoice(0)).toEqual([]);
  });
});
