import { budgetReport } from "./budget";
import { autoDeadlines, deadlineStatus } from "./deadlines";
import { findNumberIssues, type NumberingMode } from "./numbering";
import { letterReplyDeadlines, type Letter } from "./letters";
import type { Document, Project } from "./types";

export type CheckCode =
  | "overdueDeadline" | "soonDeadline" | "unpaid" | "numberGaps" | "numberDuplicates"
  | "projectOverLimit" | "projectGrantMismatch" | "projectNoLines" | "projectDocNoLine" | "dateOutsideYear" | "letterOverdue" | "letterSoon" | "invoiceOverdue" | "invoiceDueSoon";

/** Pozycja listy „do zrobienia / do sprawdzenia”. Teksty składa warstwa UI po `code` i `params`. */
export interface Attention {
  code: CheckCode;
  severity: "bad" | "warn" | "info";
  params: Record<string, string | number>;
  to: string;
}

export interface CheckInput {
  docs: Document[]; projects: Project[]; letters?: Letter[]; fiscalYear: number; today: string; numbering?: NumberingMode;
  /** Terminy oznaczone jako zrobione (pomijane w „Do zrobienia”). */
  done?: string[];
}

const RANK = { bad: 0, warn: 1, info: 2 } as const;

/** Czysta funkcja: kontrole z dodatku B ("do sprawdzenia") oraz terminy i zaległe płatności. */
export function attentionItems(i: CheckInput): Attention[] {
  const out: Attention[] = [];
  for (const d of autoDeadlines(i.fiscalYear, i.projects).filter((x) => !i.done?.includes(x.id))) {
    const s = deadlineStatus(d.date, i.today);
    if (s === "overdue") out.push({ code: "overdueDeadline", severity: "bad", params: { label: d.label, date: d.date }, to: "/terminy" });
    else if (s === "soon") out.push({ code: "soonDeadline", severity: "warn", params: { label: d.label, date: d.date }, to: "/terminy" });
  }
  for (const l of letterReplyDeadlines(i.letters ?? [], i.today)) {
    const s = deadlineStatus(l.date, i.today);
    if (s === "overdue") out.push({ code: "letterOverdue", severity: "bad", params: { label: l.label, date: l.date }, to: "/pisma" });
    else if (s === "soon") out.push({ code: "letterSoon", severity: "warn", params: { label: l.label, date: l.date }, to: "/pisma" });
  }
  const withDue = i.docs.filter((d) => !d.paid && (d.kind === "FZ") && d.dueDate);
  const late = withDue.filter((d) => d.dueDate! < i.today);
  const soon = withDue.filter((d) => d.dueDate! >= i.today && deadlineStatus(d.dueDate!, i.today) === "soon");
  if (late.length) out.push({ code: "invoiceOverdue", severity: "bad", params: { count: late.length, sum: late.reduce((s, d) => s + d.amount, 0), first: late.map((d) => d.dueDate!).sort()[0] }, to: "/dokumenty?filtr=po-terminie" });
  if (soon.length) out.push({ code: "invoiceDueSoon", severity: "warn", params: { count: soon.length, sum: soon.reduce((s, d) => s + d.amount, 0), first: soon.map((d) => d.dueDate!).sort()[0] }, to: "/dokumenty?filtr=do-zaplaty" });
  const unpaid = i.docs.filter((d) => !d.paid && d.kind === "FZ");
  if (unpaid.length) out.push({ code: "unpaid", severity: "info", params: { count: unpaid.length, sum: unpaid.reduce((s, d) => s + d.amount, 0) }, to: "/dokumenty?filtr=do-zaplaty" });

  const issues = findNumberIssues(i.docs.filter((d) => d.kind !== "PK" || !d.number.startsWith("ZR/")), i.numbering ?? "monthly");
  if (issues.duplicates.length) out.push({ code: "numberDuplicates", severity: "bad", params: { list: issues.duplicates.join(", ") }, to: "/dokumenty" });
  if (issues.gaps.length) out.push({ code: "numberGaps", severity: "warn", params: { list: issues.gaps.join(", ") }, to: "/dokumenty" });

  const outside = i.docs.filter((d) => !d.date.startsWith(String(i.fiscalYear)));
  if (outside.length) out.push({ code: "dateOutsideYear", severity: "bad", params: { count: outside.length }, to: "/dokumenty" });

  for (const p of i.projects) {
    const to = "/projekty";
    if (p.lines.length === 0) { out.push({ code: "projectNoLines", severity: "warn", params: { name: p.name }, to }); continue; }
    const planned = p.lines.reduce((s, l) => s + l.plan, 0);
    if (p.grant && planned !== p.grant) out.push({ code: "projectGrantMismatch", severity: "warn", params: { name: p.name, diff: planned - p.grant }, to });
    const mine = i.docs.filter((d) => d.projectId === p.id);
    const noLine = mine.filter((d) => !d.lineId);
    if (noLine.length) out.push({ code: "projectDocNoLine", severity: "warn", params: { name: p.name, count: noLine.length }, to });
    const over = budgetReport(p.lines, p.shiftPercent, p.shiftMode, mine).filter((l) => l.state === "overLimit");
    if (over.length) out.push({ code: "projectOverLimit", severity: "bad", params: { name: p.name, lines: over.map((l) => l.name).join(", ") }, to });
  }
  return out.sort((a, b) => RANK[a.severity] - RANK[b.severity]);
}
