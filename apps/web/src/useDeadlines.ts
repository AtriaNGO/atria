import { useMemo } from "react";
import { autoDeadlines, letterReplyDeadlines, type Deadline } from "@atria/domain";
import { useStore } from "./store";

const nextMonth = (iso: string, day: number) => { const d = new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), day)); return d.toISOString().slice(0, 10); };

/** Wszystkie terminy organizacji w jednym miejscu: ustawowe, projektowe, płatności, ZUS/PIT i odpowiedzi na pisma. */
export function useDeadlineItems(): Deadline[] {
  const { org, projects, docs, letters, doneDeadlines } = useStore();
  const year = org?.fiscalYear ?? new Date().getFullYear();
  return useMemo(() => {
    const out: Deadline[] = autoDeadlines(year, projects);
    const months = new Set<string>();
    for (const d of docs) {
      if (d.payroll) months.add(d.date.slice(0, 7));
      if (d.kind === "FZ" && !d.paid && d.dueDate) out.push({ id: `pay-${d.id}`, date: d.dueDate, label: `Zapłata faktury ${d.number}: ${d.counterparty}`, kind: "statutory", category: "payment", to: "/dokumenty?filtr=do-zaplaty" });
    }
    // ZUS i PIT za miesiąc są załatwione, gdy w kolejnych miesiącach jest ich zapłata (Wn 227 / Wn 226).
    const paidAfter = (acc: string, m: string) => docs.some((d) => d.date.slice(0, 7) > m && d.entries.some((e) => e.debit === acc));
    for (const m of months) {
      out.push({ id: `zus-${m}`, date: nextMonth(`${m}-01`, 15), label: `Składki ZUS za ${m.slice(5, 7)}.${m.slice(0, 4)}`, kind: "statutory", category: "tax", to: "/kadry", done: paidAfter("227", m) });
      out.push({ id: `pit-${m}`, date: nextMonth(`${m}-01`, 20), label: `Zaliczka PIT za ${m.slice(5, 7)}.${m.slice(0, 4)}`, kind: "statutory", category: "tax", to: "/kadry", done: paidAfter("226", m) });
    }
    for (const l of letterReplyDeadlines(letters, "0000-00-00")) out.push({ id: `let-${l.id}`, date: l.date, label: `Odpowiedź na pismo ${l.label}`, kind: "statutory", category: "letter", to: "/pisma" });
    return out.map((d) => (doneDeadlines.includes(d.id) ? { ...d, done: true } : d)).sort((a, b) => a.date.localeCompare(b.date));
  }, [year, projects, docs, letters, doneDeadlines]);
}
