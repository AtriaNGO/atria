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

/** Przesunięcie kwoty między pozycjami. Zwraca nowe pozycje albo kod błędu. */
export type ShiftError = "same" | "amount" | "source" | "target";
export function shiftFunds<L extends { id: string; plan: Grosze; base?: Grosze }>(
  lines: L[], fromId: string, toId: string, amount: Grosze, percent: number, mode: ShiftMode, spentById: Record<string, Grosze> = {},
): { lines: L[] } | { error: ShiftError } {
  if (fromId === toId) return { error: "same" };
  const from = lines.find((l) => l.id === fromId), to = lines.find((l) => l.id === toId);
  if (!from || !to || !Number.isInteger(amount) || amount <= 0) return { error: "amount" };
  const f = from.plan - amount, g = to.plan + amount;
  const rf = shiftRange(from.base ?? from.plan, percent, mode), rt = shiftRange(to.base ?? to.plan, percent, mode);
  if (f < rf.min || f < (spentById[fromId] ?? 0)) return { error: "source" };
  if (g > rt.max) return { error: "target" };
  return { lines: lines.map((l) => (l.id === fromId ? { ...l, base: l.base ?? l.plan, plan: f } : l.id === toId ? { ...l, base: l.base ?? l.plan, plan: g } : l)) };
}

export interface LineReport { id: string; name: string; plan: Grosze; spent: Grosze; left: Grosze; range: { min: Grosze; max: Grosze }; state: LineState }

/** Stan pozycji budżetu na podstawie wydatków z dokumentów projektu. */
export function budgetReport(
  lines: { id: string; name: string; plan: Grosze; base?: Grosze }[], percent: number, mode: ShiftMode, docs: { lineId?: string; amount: Grosze }[],
): LineReport[] {
  return lines.map((l) => {
    const spent = docs.filter((d) => d.lineId === l.id).reduce((s, d) => s + d.amount, 0);
    const base = l.base ?? l.plan;
    const range = shiftRange(base, percent, mode);
    return { id: l.id, name: l.name, plan: l.plan, spent, left: l.plan - spent, range, state: lineState(spent, base, range, l.plan !== base) };
  });
}

/** Dokumenty, które liczą się jako wydatek projektu: bez faktur sprzedaży i bilansu otwarcia. */
/** Koszt projektu: faktura zakupu, rachunek, delegacja, polecenie księgowania. Wyciąg i kasa tylko wtedy, gdy obciążają konto kosztów (4xx);
 *  wpływ dotacji na rachunek przypisany do projektu nie jest wydatkiem. */
export function isProjectCost(d: { kind: string; entries?: { debit: string }[] }): boolean {
  if (d.kind === "FS" || d.kind === "BO") return false;
  if (d.kind === "WB" || d.kind === "RK") return (d.entries ?? []).some((e) => e.debit.startsWith("4"));
  return true;
}

export type ProjectWarningCode = "overGrant" | "outsidePeriod" | "unassignedLine";
export interface ProjectWarning { code: ProjectWarningCode; count?: number; spent?: Grosze; grant?: Grosze }

/** Ostrzeżenia dla projektu: wydatki ponad dotację, koszty spoza okresu realizacji, dokumenty bez pozycji budżetu. */
export function projectWarnings(
  project: { grant: Grosze; start: string; end: string },
  docs: { kind: string; date: string; amount: Grosze; lineId?: string }[],
): ProjectWarning[] {
  const costs = docs.filter(isProjectCost);
  const out: ProjectWarning[] = [];
  const spent = costs.reduce((s, d) => s + d.amount, 0);
  if (project.grant > 0 && spent > project.grant) out.push({ code: "overGrant", spent, grant: project.grant });
  const outside = costs.filter((d) => (project.start && d.date < project.start) || (project.end && d.date > project.end));
  if (outside.length) out.push({ code: "outsidePeriod", count: outside.length });
  const noLine = costs.filter((d) => !d.lineId);
  if (noLine.length) out.push({ code: "unassignedLine", count: noLine.length });
  return out;
}
