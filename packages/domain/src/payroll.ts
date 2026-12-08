import type { Grosze } from "./money";
import type { Payroll } from "./ledger";

/**
 * Stawki i limity z datą obowiązywania (nie w kodzie logiki). Wartości pochodzą ze szkicu
 * (rok 2026) i są DO POTWIERDZENIA przez księgową / kadrową (docs/knowledge/kadry.md).
 */
export interface PayrollRates {
  validFrom: string;
  minMonthly: Grosze; minHourly: Grosze;
  pensionEmployee: number; disabilityEmployee: number; sicknessEmployee: number; health: number;
  pensionEmployer: number; disabilityEmployer: number; accident: number; laborFund: number; guaranteedFund: number;
  costRate: number; copyrightCostRate: number; pitRate: number; flatRateLimit: Grosze; youthRelief: Grosze;
}
export const RATES_2026: PayrollRates = {
  validFrom: "2026-01-01", minMonthly: 480600, minHourly: 3140,
  pensionEmployee: 9.76, disabilityEmployee: 1.5, sicknessEmployee: 2.45, health: 9,
  pensionEmployer: 9.76, disabilityEmployer: 6.5, accident: 1.67, laborFund: 2.45, guaranteedFund: 0.1,
  costRate: 20, copyrightCostRate: 50, pitRate: 12, flatRateLimit: 20000, youthRelief: 8552800,
};

export type ContractType = "volunteer" | "zlecenie" | "dzielo";
/** Składki: bez składek (np. student do 26 lat), tylko zdrowotna (inny tytuł ≥ minimalnej), pełne. */
export type ZusMode = "exempt" | "healthOnly" | "full";

export interface PayrollInput {
  type: ContractType; gross: Grosze; zus: ZusMode; under26: boolean; copyright?: boolean; sickness?: boolean; rates?: PayrollRates;
  /** Przychód już zwolniony z PIT w tym roku (ulga dla młodych); limit roczny dotyczy sumy. */
  youthUsed?: Grosze;
}
export interface PayrollResult extends Payroll {
  social: Grosze; health: Grosze; taxBase: Grosze; net: Grosze; employerBreakdown: Record<string, Grosze>;
}

const pct = (g: Grosze, p: number) => Math.round((g * p) / 100);
const toZl = (g: Grosze) => Math.round(g / 100) * 100;

/** Wyliczenie rachunku wg dodatku C. Kwoty w groszach; podstawa i podatek PIT zaokrąglane do złotych. */
export function calcPayroll(i: PayrollInput): PayrollResult {
  const r = i.rates ?? RATES_2026;
  const empty = { social: 0, health: 0, taxBase: 0, pit: 0, employeeZus: 0, employerZus: 0, employerBreakdown: {} as Record<string, Grosze> };
  if (i.type === "volunteer") return { ...empty, gross: i.gross, net: i.gross };
  // Zwolnienie ze składek dotyczy studenta do 26. roku życia: po 26. urodzinach składki naliczamy jak dla pełnego zlecenia.
  const mode: ZusMode = i.type === "dzielo" ? "exempt" : i.zus === "exempt" && !i.under26 ? "full" : i.zus;
  let social = 0, health = 0, employer = 0;
  const breakdown: Record<string, Grosze> = {};
  if (mode === "full") {
    social = pct(i.gross, r.pensionEmployee) + pct(i.gross, r.disabilityEmployee) + (i.sickness ? pct(i.gross, r.sicknessEmployee) : 0);
    health = pct(i.gross - social, r.health);
    breakdown.pension = pct(i.gross, r.pensionEmployer); breakdown.disability = pct(i.gross, r.disabilityEmployer);
    breakdown.accident = pct(i.gross, r.accident); breakdown.guaranteedFund = pct(i.gross, r.guaranteedFund);
    breakdown.laborFund = i.gross >= r.minMonthly ? pct(i.gross, r.laborFund) : 0;
    employer = Object.values(breakdown).reduce((s, x) => s + x, 0);
  } else if (mode === "healthOnly") {
    health = pct(i.gross, r.health);
  }
  const employeeSocial = social;
  let taxBase = 0, pit = 0;
  // Ulga dla młodych: zwolniona jest tylko część mieszcząca się w rocznym limicie, resztę opodatkowujemy jak zwykle.
  const exempt = i.under26 ? Math.max(0, Math.min(i.gross, r.youthRelief - (i.youthUsed ?? 0))) : 0;
  const taxable = i.gross - exempt;
  if (taxable <= 0) { /* cały przychód zwolniony z PIT */ }
  else if (taxable <= r.flatRateLimit) { taxBase = toZl(taxable); pit = toZl(pct(taxBase, r.pitRate)); }
  else {
    const kup = pct(taxable - employeeSocial, i.copyright && i.type === "dzielo" ? r.copyrightCostRate : r.costRate);
    taxBase = toZl(Math.max(0, taxable - employeeSocial - kup));
    pit = toZl(pct(taxBase, r.pitRate));
  }
  const employeeZus = social + health;
  return { gross: i.gross, social, health, taxBase, pit, employeeZus, employerZus: employer, employerBreakdown: breakdown, net: i.gross - employeeZus - pit };
}

/** Kontrola stawki godzinowej względem minimalnej (blokada dla zlecenia). */
export function belowMinHourly(gross: Grosze, hours: number, rates: PayrollRates = RATES_2026): boolean {
  return hours > 0 && gross / hours < rates.minHourly;
}

/** PESEL: 11 cyfr, wagi 1,3,7,9,1,3,7,9,1,3, cyfra kontrolna. */
export function isValidPesel(p: string): boolean {
  if (!/^\d{11}$/.test(p)) return false;
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const s = w.reduce((a, x, i) => a + x * Number(p[i]), 0);
  return (10 - (s % 10)) % 10 === Number(p[10]);
}

/** Data urodzenia z PESEL (kodowanie wieku w miesiącu: 80–92 → 18xx, 0–12 → 19xx, 20–32 → 20xx, 40–52 → 21xx). */
export function birthDateFromPesel(p: string): string | null {
  if (!isValidPesel(p)) return null;
  const yy = Number(p.slice(0, 2)); let mm = Number(p.slice(2, 4)); const dd = Number(p.slice(4, 6));
  const century = mm >= 80 ? 1800 : mm >= 60 ? 2200 : mm >= 40 ? 2100 : mm >= 20 ? 2000 : 1900;
  mm = mm % 20;
  const iso = `${century + yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  const d = new Date(iso + "T00:00:00Z");
  if (d.getTime() > Date.now()) return null;
  return d.getUTCMonth() + 1 === mm && d.getUTCDate() === dd ? iso : null;
}

export function ageOn(birth: string, today: string): number {
  const [by, bm, bd] = birth.split("-").map(Number); const [ty, tm, td] = today.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}
