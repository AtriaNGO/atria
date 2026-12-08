import type { OrganizationId } from "./types";
import { nextLetterNumber, type Letter } from "./letters";

/** Zapisany szkic dokumentu z edytora wzorów. */
export interface DocDraft {
  id: string; organizationId: OrganizationId;
  template: string; name: string; date: string;
  /** Znak pisma (BS/rok/N) lub numer uchwały (N/rok); nadawany automatycznie. */
  number: string;
  vars: Record<string, string>;
  body: string;
  updatedAt: string;
}

/** Następny numer dla szkicu: pisma dostają znak BS/RRRR/N (wspólny z rejestrem pism), pozostałe wzory N/RRRR liczone osobno dla wzoru. */
export function nextDraftNumber(template: string, date: string, drafts: Pick<DocDraft, "template" | "number" | "date">[], letters: Pick<Letter, "direction" | "number">[]): string {
  if (template === "letter") {
    const used = drafts.filter((d) => d.template === "letter").map((d) => ({ direction: "out" as const, number: d.number }));
    return nextLetterNumber("out", date, [...letters, ...used]);
  }
  const year = date.slice(0, 4);
  const seqs = drafts.filter((d) => d.template === template && d.date.slice(0, 4) === year).map((d) => parseInt(d.number, 10)).filter(Number.isFinite);
  return `${(seqs.length ? Math.max(...seqs) : 0) + 1}/${year}`;
}
