import type { Contribution, ContributionKind, Indicator } from "./types";
import type { Grosze } from "./money";

export type IndicatorState = "noValue" | "done" | "aboveMin" | "belowAfterEnd" | "atRisk" | "inProgress";

const ts = (iso: string) => new Date(iso + "T00:00:00Z").getTime();

/** Stan wskaźnika wg reguł z dodatku B: próg domyślnie 80%, zagrożony gdy minęło >50% czasu, a realizacja <60% upływu czasu. */
export function indicatorState(ind: Indicator, period: { start: string; end: string }, today: string): IndicatorState {
  if (!(ind.target > 0)) return "noValue";
  if (ind.achieved >= ind.target) return "done";
  const ratio = ind.achieved / ind.target;
  const threshold = (ind.threshold ?? 80) / 100;
  if (period.end && today > period.end) return ratio >= threshold ? "aboveMin" : "belowAfterEnd";
  if (period.start && period.end && period.end > period.start) {
    const elapsed = (ts(today) - ts(period.start)) / (ts(period.end) - ts(period.start));
    if (elapsed > 0.5 && ratio < 0.6 * elapsed) return "atRisk";
  }
  return "inProgress";
}

/** Zestawienie wkładu własnego wg rodzaju oraz razem. */
export function contributionSummary(list: Pick<Contribution, "kind" | "amount">[]): { byKind: Record<ContributionKind, Grosze>; total: Grosze } {
  const byKind: Record<ContributionKind, Grosze> = { financial: 0, personal: 0, inkind: 0 };
  for (const c of list) byKind[c.kind] += c.amount;
  return { byKind, total: byKind.financial + byKind.personal + byKind.inkind };
}

