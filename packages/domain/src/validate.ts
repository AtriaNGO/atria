import type { Grosze } from "./money";
import type { DocKind, Entry } from "./types";

export type ErrorCode =
  | "date.missing" | "date.outsideYear" | "number.missing" | "number.used" | "counterparty.missing" | "invoiceNo.missing"
  | "entries.empty" | "amount.invalid" | "account.missing" | "account.same" | "deductions.exceed";
export type WarningCode = "cost.over1500" | "cost.over3500" | "date.beforeIssue" | "number.monthMismatch" | "opening.techBalance";

export interface DraftDoc {
  kind: DocKind; date?: string; number?: string; counterparty?: string; invoiceNumber?: string; issueDate?: string;
  entries: Entry[]; fiscalYear: number; usedNumbers: string[]; gross?: Grosze; deductions?: Grosze;
}
const NEEDS_PARTY: DocKind[] = ["FZ", "FS", "UZ"];

export function validateDocument(d: DraftDoc): { errors: ErrorCode[]; warnings: WarningCode[] } {
  const errors: ErrorCode[] = [], warnings: WarningCode[] = [];
  if (!d.date) errors.push("date.missing");
  else if (Number(d.date.slice(0, 4)) !== d.fiscalYear) errors.push("date.outsideYear");
  if (!d.number?.trim()) errors.push("number.missing");
  else if (d.usedNumbers.includes(d.number)) errors.push("number.used");
  if (NEEDS_PARTY.includes(d.kind)) {
    if (!d.counterparty?.trim()) errors.push("counterparty.missing");
    if (!d.invoiceNumber?.trim()) errors.push("invoiceNo.missing");
  }
  if (d.entries.length === 0) errors.push("entries.empty");
  if (d.entries.some((e) => !Number.isInteger(e.amount) || e.amount <= 0)) errors.push("amount.invalid");
  if (d.entries.some((e) => !e.debit || !e.credit)) errors.push("account.missing");
  if (d.entries.some((e) => e.debit && e.debit === e.credit)) errors.push("account.same");
  if (d.gross !== undefined && (d.deductions ?? 0) > d.gross) errors.push("deductions.exceed");

  if (d.date && d.number && d.kind !== "BO") {
    const parts = d.number.split("/");
    if (parts.length === 3 && /^\d+$/.test(parts[0]) && /^\d{2}$/.test(parts[1]) && parts[1] !== d.date.slice(5, 7)) warnings.push("number.monthMismatch");
  }
  if (d.issueDate && d.date && d.date < d.issueDate) warnings.push("date.beforeIssue");
  if (d.kind === "BO" && d.entries.some((e) => e.debit === "XXX" || e.credit === "XXX")) warnings.push("opening.techBalance");
  const cost = d.kind === "FZ" ? d.entries.reduce((s, e) => s + e.amount, 0) : 0;
  if (cost > 350000) warnings.push("cost.over3500");
  else if (cost > 150000) warnings.push("cost.over1500");
  return { errors, warnings };
}
