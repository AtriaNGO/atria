import type { DocKind } from "./types";

export type NumberingMode = "continuous" | "monthly" | "byKind";

export function formatNumber(mode: NumberingMode, kind: DocKind, seq: number, date: string): string {
  const [y, m] = date.split("-");
  if (mode === "continuous") return `${seq}/${y}`;
  if (mode === "monthly") return `${seq}/${m}/${y}`;
  return `${kind}/${seq}/${y}`;
}

/** Klucz grupy numeracji: następny numer = najwyższy w grupie + 1. */
export function numberKey(mode: NumberingMode, kind: DocKind, date: string): string {
  const [y, m] = date.split("-");
  return mode === "continuous" ? y : mode === "monthly" ? `${y}-${m}` : `${kind}-${y}`;
}

export function nextNumber(mode: NumberingMode, kind: DocKind, date: string, existing: { kind: DocKind; date: string; number: string }[]): string {
  const key = numberKey(mode, kind, date);
  const seqs = existing.filter((d) => numberKey(mode, d.kind, d.date) === key).map((d) => parseInt(d.number.replace(/^[A-Z]+\//, ""), 10)).filter(Number.isFinite);
  return formatNumber(mode, kind, (seqs.length ? Math.max(...seqs) : 0) + 1, date);
}

/** Luki i duplikaty liczone osobno w każdej grupie numeracji (rok, miesiąc lub rodzaj). */
export function findNumberIssues(docs: { kind: DocKind; date: string; number: string }[], mode: NumberingMode): { duplicates: string[]; gaps: string[] } {
  const groups = new Map<string, string[]>();
  for (const d of docs) {
    const k = numberKey(mode, d.kind, d.date);
    groups.set(k, [...(groups.get(k) ?? []), d.number]);
  }
  const duplicates: string[] = [], gaps: string[] = [];
  for (const [key, numbers] of groups) {
    const seen = new Set<string>();
    for (const x of numbers) { if (seen.has(x)) duplicates.push(x); seen.add(x); }
    const seqs = [...new Set(numbers.map((x) => parseInt(x.replace(/^[A-Z]+\//, ""), 10)).filter(Number.isFinite))].sort((a, b) => a - b);
    for (let i = 1; i < seqs.length; i++) for (let g = seqs[i - 1] + 1; g < seqs[i]; g++) gaps.push(`${key}#${g}`);
  }
  return { duplicates, gaps };
}
