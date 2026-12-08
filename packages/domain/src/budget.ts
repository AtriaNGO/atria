import type { Grosze } from "./money";

export type ShiftMode = "change" | "increase";

/** Dopuszczalny zakres pozycji po przesunięciach: d = ⌊plan × % / 100⌋. */
export function shiftRange(plan: Grosze, percent: number, mode: ShiftMode): { min: Grosze; max: Grosze } {
  const d = Math.floor((plan * percent) / 100);
  return { min: mode === "change" ? plan - d : 0, max: plan + d };
}

export type LineState = "overLimit" | "withinShift" | "afterShift" | "ok";

export function lineState(spent: Grosze, plan: Grosze, range: { min: Grosze; max: Grosze }, shifted: boolean): LineState {
  if (spent > range.max) return "overLimit";
  if (spent > plan) return "withinShift";
  return shifted ? "afterShift" : "ok";
}

/** Suma po przesunięciach = suma planu; pozycja nie schodzi poniżej wydatków i mieści się w dozwolonym zakresie. */
export function validateShifts(plans: Grosze[], after: Grosze[], spent: Grosze[], ranges?: { min: Grosze; max: Grosze }[]): boolean {
  const sum = (a: Grosze[]) => a.reduce((s, x) => s + x, 0);
  return sum(plans) === sum(after) && after.every((v, i) => v >= spent[i] && (!ranges || (v >= ranges[i].min && v <= ranges[i].max)));
}

export interface LineReport { id: string; name: string; plan: Grosze; spent: Grosze; left: Grosze; range: { min: Grosze; max: Grosze }; state: LineState }

/** Stan pozycji budżetu na podstawie wydatków z dokumentów projektu. */
export function budgetReport(
  lines: { id: string; name: string; plan: Grosze }[], percent: number, mode: ShiftMode, docs: { lineId?: string; amount: Grosze }[],
): LineReport[] {
  return lines.map((l) => {
    const spent = docs.filter((d) => d.lineId === l.id).reduce((s, d) => s + d.amount, 0);
    const range = shiftRange(l.plan, percent, mode);
    return { id: l.id, name: l.name, plan: l.plan, spent, left: l.plan - spent, range, state: lineState(spent, l.plan, range, false) };
  });
}
