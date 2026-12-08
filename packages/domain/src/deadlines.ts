import type { Project } from "./types";

export type DeadlineCategory = "tax" | "report" | "project" | "payment" | "letter";
export interface Deadline { id: string; date: string; label: string; kind: "statutory" | "project"; category: DeadlineCategory; /** Ścieżka strony, do której prowadzi termin. */ to?: string; /** Termin załatwiony (oznaczony ręcznie albo wynika z ksiąg, np. zapłacone składki). */ done?: boolean }

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Terminy automatyczne. Daty ustawowe są do potwierdzenia przez księgową (docs/knowledge/ksiegowosc-ngo.md). */
export function autoDeadlines(fiscalYear: number, projects: Pick<Project, "id" | "name" | "end">[]): Deadline[] {
  const y = fiscalYear + 1;
  const out: Deadline[] = [
    { id: "pit4r", date: `${y}-01-31`, label: "PIT-4R i PIT-11 (jeśli były umowy)", kind: "statutory", category: "tax", to: "/kadry" },
    { id: "pit11", date: `${y}-02-28`, label: "PIT-11 dla osób", kind: "statutory", category: "tax", to: "/kadry" },
    { id: "report", date: `${y}-03-31`, label: "Sporządzenie sprawozdania rocznego i CIT-8", kind: "statutory", category: "report", to: "/sprawozdanie" },
    { id: "approve", date: `${y}-06-30`, label: "Zatwierdzenie sprawozdania", kind: "statutory", category: "report", to: "/sprawozdanie" },
    { id: "kas", date: `${y}-07-10`, label: "Złożenie sprawozdania do Szefa KAS", kind: "statutory", category: "report", to: "/sprawozdanie" },
  ];
  for (const p of projects) {
    if (!p.end) continue;
    out.push({ id: `rep-${p.id}`, date: addDays(p.end, 30), label: `Sprawozdanie z projektu: ${p.name}`, kind: "project", category: "project", to: "/projekty" });
    out.push({ id: `ret-${p.id}`, date: addDays(p.end, 15), label: `Zwrot niewykorzystanej dotacji: ${p.name}`, kind: "project", category: "project", to: "/projekty" });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export type DeadlineStatus = "overdue" | "soon" | "later";
export function deadlineStatus(date: string, today: string): DeadlineStatus {
  if (date < today) return "overdue";
  return date <= addDays(today, 14) ? "soon" : "later";
}

export interface Settlement { counterparty: string; receivable: number; payable: number }

/** Rozrachunki wg kontrahenta: FZ nieopłacone to zobowiązanie, FS nieopłacone to należność. */
export function settlements(docs: { kind: string; counterparty: string; amount: number; paid: boolean }[]): Settlement[] {
  const m = new Map<string, Settlement>();
  for (const d of docs) {
    if (d.paid || (d.kind !== "FZ" && d.kind !== "FS" && d.kind !== "UZ")) continue;
    const s = m.get(d.counterparty) ?? { counterparty: d.counterparty, receivable: 0, payable: 0 };
    if (d.kind === "FS") s.receivable += d.amount; else s.payable += d.amount;
    m.set(d.counterparty, s);
  }
  return [...m.values()].sort((a, b) => b.payable + b.receivable - (a.payable + a.receivable));
}
