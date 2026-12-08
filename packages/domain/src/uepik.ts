import type { Grosze } from "./money";
import type { Document, UepikCost, UepikRevenue } from "./types";

/** Wiersz zestawienia przychodów i kosztów (załącznik 1). Kolumny 7–12 w groszach. */
export interface UepikRow {
  lp: number; date: string; number: string; counterparty: string; address: string; description: string;
  c7: Grosze; c8: Grosze; c9: Grosze; c10: Grosze; c11: Grosze; c12: Grosze;
}
export interface UepikSums { c7: Grosze; c8: Grosze; c9: Grosze; c10: Grosze; c11: Grosze; c12: Grosze }

const zero = (): UepikSums => ({ c7: 0, c8: 0, c9: 0, c10: 0, c11: 0, c12: 0 });
const REVENUE_COL: Record<UepikRevenue, "c7" | "c8" | "c9"> = { nonpaid: "c7", paid: "c8", other: "c9" };

export const isUepikDoc = (d: Pick<Document, "uepik">) => !!d.uepik;

/** Zestawienie: wiersze w kolejności dat, numer pozycji (lp) nadawany po sortowaniu. Kol. 10 = suma kol. 7–9. */
export function uepikRows(docs: Document[]): UepikRow[] {
  return docs.filter(isUepikDoc)
    .sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number, "pl", { numeric: true }))
    .map((d, i) => {
      const row: UepikRow = { lp: i + 1, date: d.date, number: d.number, counterparty: d.counterparty, address: d.uepik?.address ?? "", description: d.description, c7: 0, c8: 0, c9: 0, c10: 0, c11: 0, c12: 0 };
      if (d.uepik?.revenue) { row[REVENUE_COL[d.uepik.revenue]] = d.amount; row.c10 = d.amount; }
      if (d.uepik?.cost) row[d.uepik.cost === "deductible" ? "c11" : "c12"] = d.amount;
      return row;
    });
}

export function sumRows(rows: UepikRow[]): UepikSums {
  return rows.reduce((s, r) => ({ c7: s.c7 + r.c7, c8: s.c8 + r.c8, c9: s.c9 + r.c9, c10: s.c10 + r.c10, c11: s.c11 + r.c11, c12: s.c12 + r.c12 }), zero());
}

/** „Razem w okresie” (miesiąc RRRR-MM) i „Razem od początku roku” do końca tego miesiąca. */
export function uepikPeriod(rows: UepikRow[], month: string): { period: UepikSums; ytd: UepikSums } {
  const year = month.slice(0, 4);
  return {
    period: sumRows(rows.filter((r) => r.date.startsWith(month))),
    ytd: sumRows(rows.filter((r) => r.date.startsWith(year) && r.date.slice(0, 7) <= month)),
  };
}

/** Dochód orientacyjny: przychody minus koszty uzyskania przychodów (kol. 10 − kol. 11). Wiążące rozliczenie robi księgowa. */
export const uepikIncome = (s: UepikSums): Grosze => s.c10 - s.c11;

export type UepikError = "date" | "number" | "amount" | "category";
export function validateUepikEntry(e: { date: string; number: string; amount: Grosze; revenue?: UepikRevenue; cost?: UepikCost }, fiscalYear: number): UepikError[] {
  const out: UepikError[] = [];
  if (!e.date || !e.date.startsWith(String(fiscalYear))) out.push("date");
  if (!e.number.trim()) out.push("number");
  if (!(e.amount > 0)) out.push("amount");
  if (!e.revenue === !e.cost) out.push("category"); // dokładnie jedno: przychód albo koszt
  return out;
}
