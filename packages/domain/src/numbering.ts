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

export function findNumberIssues(numbers: string[]): { duplicates: string[]; gaps: number[] } {
  const seen = new Set<string>(), duplicates: string[] = [];
  for (const n of numbers) { if (seen.has(n)) duplicates.push(n); seen.add(n); }
  const seqs = [...new Set(numbers.map((n) => parseInt(n.replace(/^[A-Z]+\//, ""), 10)).filter(Number.isFinite))].sort((a, b) => a - b);
  const gaps: number[] = [];
  for (let i = 1; i < seqs.length; i++) for (let g = seqs[i - 1] + 1; g < seqs[i]; g++) gaps.push(g);
  return { duplicates, gaps };
}
