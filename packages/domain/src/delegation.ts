import type { Grosze } from "./money";
import type { Entry } from "./types";

/** Stawki delegacji z datą obowiązywania. Wartości ze szkicu (2026), DO POTWIERDZENIA przez księgową. */
export interface DelegationRates {
  validFrom: string; dailyAllowance: Grosze;
  perKm: { car: Grosze; carSmall: Grosze; motorcycle: Grosze; moped: Grosze };
  mealCut: { breakfast: number; lunch: number; dinner: number };
}
export const DELEGATION_RATES_2026: DelegationRates = {
  validFrom: "2026-01-01", dailyAllowance: 4500,
  perKm: { car: 115, carSmall: 89, motorcycle: 69, moped: 42 },
  mealCut: { breakfast: 25, lunch: 50, dinner: 25 },
};
export type Vehicle = "car" | "carSmall" | "motorcycle" | "moped";

export interface DelegationInput {
  hours: number; vehicle?: Vehicle; km: number;
  /** Liczba posiłków zapewnionych w całej podróży. */
  meals: { breakfast: number; lunch: number; dinner: number };
  tickets: Grosze; lodging: Grosze; other: Grosze; rates?: DelegationRates;
}
export interface DelegationResult { allowanceGross: Grosze; mealDeduction: Grosze; allowance: Grosze; mileage: Grosze; total: Grosze }

/** Dieta za czas podróży: do 24 h (<8 h: 0, 8–12 h: połowa, >12 h: cała); dłużej: cała za każdą dobę, reszta ≤8 h połowa, >8 h cała. */
export function allowanceFor(hours: number, daily: Grosze): Grosze {
  if (hours <= 0) return 0;
  if (hours <= 24) return hours < 8 ? 0 : hours <= 12 ? Math.round(daily / 2) : daily;
  const days = Math.floor(hours / 24);
  const rest = hours - days * 24;
  return days * daily + (rest <= 0 ? 0 : rest <= 8 ? Math.round(daily / 2) : daily);
}

export function calcDelegation(i: DelegationInput): DelegationResult {
  const r = i.rates ?? DELEGATION_RATES_2026;
  const nn = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
  i = { ...i, km: nn(i.km), tickets: nn(i.tickets), lodging: nn(i.lodging), other: nn(i.other), hours: nn(i.hours), meals: { breakfast: Math.floor(nn(i.meals.breakfast)), lunch: Math.floor(nn(i.meals.lunch)), dinner: Math.floor(nn(i.meals.dinner)) } };
  const allowanceGross = allowanceFor(i.hours, r.dailyAllowance);
  const cut = (i.meals.breakfast * r.mealCut.breakfast + i.meals.lunch * r.mealCut.lunch + i.meals.dinner * r.mealCut.dinner) / 100 * r.dailyAllowance;
  const mealDeduction = Math.min(allowanceGross, Math.round(cut));
  const allowance = allowanceGross - mealDeduction;
  const mileage = i.vehicle ? Math.round(i.km * r.perKm[i.vehicle]) : 0;
  return { allowanceGross, mealDeduction, allowance, mileage, total: allowance + mileage + i.tickets + i.lodging + i.other };
}

/** Księgowanie rozliczenia delegacji (PK): Wn koszt / Ma 234. */
export function postDelegation(total: Grosze, costAccount = "409"): Entry[] {
  return total > 0 ? [{ debit: costAccount, credit: "234", amount: total }] : [];
}

export const hoursBetween = (startIso: string, endIso: string) => Math.max(0, (new Date(endIso).getTime() - new Date(startIso).getTime()) / 3_600_000);
