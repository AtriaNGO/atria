import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Check, ChevronLeft, ChevronRight, Landmark, Mail, ScrollText, Wallet } from "lucide-react";
import { deadlineStatus, type DeadlineCategory } from "@atria/domain";
import { Badge, PageHead } from "@atria/ui";
import { formatDate, t } from "@atria/i18n";
import { useDeadlineItems } from "../useDeadlines";
import { useStore } from "../store";

const TONE = { overdue: "bad", soon: "warn", later: "info" } as const;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const ICON = { tax: Landmark, report: ScrollText, project: Briefcase, payment: Wallet, letter: Mail } as const;
const CATS = ["tax", "report", "project", "payment", "letter"] as const satisfies readonly DeadlineCategory[];
const pad = (n: number) => String(n).padStart(2, "0");
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

export function DeadlinesPage() {
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const items = useDeadlineItems();
  const { toggleDeadline } = useStore();
  const [ym, setYm] = useState(() => {
    // Start: bieżący miesiąc, a gdy nie ma w nim terminów, miesiąc najbliższego terminu.
    const cur = today.slice(0, 7);
    const target = items.some((d) => d.date.startsWith(cur)) ? cur : (items.find((d) => d.date >= today)?.date ?? today).slice(0, 7);
    return { y: Number(target.slice(0, 4)), m: Number(target.slice(5, 7)) - 1 };
  });
  const [picked, setPicked] = useState<string | null>(null);

  const first = new Date(Date.UTC(ym.y, ym.m, 1));
  const lead = (first.getUTCDay() + 6) % 7; // poniedziałek = 0
  const days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => i - lead + 1);
  const iso = (d: number) => `${ym.y}-${pad(ym.m + 1)}-${pad(d)}`;
  const byDate = new Map<string, typeof items>();
  for (const d of items) byDate.set(d.date, [...(byDate.get(d.date) ?? []), d]);
  const monthItems = items.filter((d) => d.date.startsWith(`${ym.y}-${pad(ym.m + 1)}`));
  const shown = picked ? (byDate.get(picked) ?? []) : monthItems;
  const go = (delta: number) => { const d = new Date(Date.UTC(ym.y, ym.m + delta, 1)); setYm({ y: d.getUTCFullYear(), m: d.getUTCMonth() }); setPicked(null); };

  return (
    <>
      <PageHead title={t.deadlines.title} lead={t.deadlines.lead} />
      <div className="cal-layout">
      <div className="cal-main">
      <section className="cal" aria-label={t.deadlines.title}>
        <div className="cal-head">
          <h2 className="cal-title" aria-live="polite">{cap(t.deadlines.months[ym.m]!)} {ym.y}</h2>
          <div className="cal-nav">
            <button type="button" className="at-btn at-btn-line cal-btn" onClick={() => go(-1)} aria-label={t.deadlines.prev}><ChevronLeft size={18} /></button>
            <button type="button" className="at-btn at-btn-line cal-btn cal-today" onClick={() => { setYm({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }); setPicked(null); }}>{t.deadlines.todayBtn}</button>
            <button type="button" className="at-btn at-btn-line cal-btn" onClick={() => go(1)} aria-label={t.deadlines.next}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="cal-grid">
          <div className="cal-row">{t.deadlines.weekdays.map((w) => <div key={w} className="cal-wd">{w}</div>)}</div>
          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <div className="cal-row" key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((d, c) => {
                if (d < 1 || d > days) return <div className="cal-day cal-out" key={c} />;
                const key = iso(d); const ev = byDate.get(key) ?? [];
                return (
                  <div key={c} className={`cal-day${key === today ? " cal-now" : ""}${picked === key ? " cal-sel" : ""}`}>
                    <button type="button" className="cal-cell" onClick={() => setPicked(picked === key ? null : key)} aria-pressed={picked === key} aria-current={key === today ? "date" : undefined}
                      aria-label={`${d} ${t.deadlines.monthsGen[ym.m]}${key === today ? `, ${t.deadlines.todayWord}` : ""}${ev.length ? `, ${ev.map((e) => `${e.label} (${t.deadlines.cat[e.category].toLowerCase()}, ${t.deadlines.status[deadlineStatus(e.date, today)].toLowerCase()})`).join("; ")}` : ""}`}>
                      <span className="cal-num">{d}</span>
                      {ev.length > 0 && <span className="cal-dots" aria-hidden>{[...new Set(ev.map((e) => e.category))].slice(0, 4).map((c) => <span key={c} className={`cal-dot cal-chip-${c}`} />)}{ev.length > 1 && <span className="cal-more">{ev.length}</span>}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
      <ul className="cal-legend" aria-label={t.deadlines.legend}>
        {CATS.map((k) => { const I = ICON[k]; return <li key={k}><span className={`cal-chip cal-chip-${k} cal-key`} aria-hidden><I size={14} /></span> {t.deadlines.cat[k]}</li>; })}
      </ul>
      </div>
      <aside className="cal-aside" aria-live="polite" aria-atomic="true">
      <h2 className="cal-list-h">{picked ? formatDate(picked) : t.deadlines.monthList}</h2>
      {shown.length === 0 ? <p className="hint">{picked ? t.deadlines.dayEmpty : t.deadlines.monthEmpty}</p> : (
        <ul className="cal-list">
          {shown.map((d) => { const s = deadlineStatus(d.date, today); return (
            <li key={d.id} className={`dl-item dl-${d.done ? "done" : s}`}>
              <span className={`cal-chip cal-chip-${d.category} cal-key`} aria-hidden>{(() => { const I = ICON[d.category]; return <I size={16} />; })()}</span>
              <span className="dl-body">
                {d.to ? <Link className="dl-title" to={d.to}>{d.label}</Link> : <span className="dl-title">{d.label}</span>}
                <span className="dl-meta"><span className="mono">{formatDate(d.date)}</span> · {t.deadlines.cat[d.category]}</span>
              </span>
              <span className="dl-side">
                {d.done ? <Badge tone="ok">{t.deadlines.done}</Badge> : s !== "later" && <Badge tone={TONE[s]}>{s === "overdue" ? t.deadlines.status.overdue : t.deadlines.inDays(daysBetween(today, d.date))}</Badge>}
                <button type="button" className={`iconbtn dl-check${d.done ? " on" : ""}`} aria-pressed={!!d.done} title={d.done ? t.deadlines.undone : t.deadlines.markDone} aria-label={`${d.done ? t.deadlines.undone : t.deadlines.markDone}: ${d.label}`} onClick={() => toggleDeadline(d.id)}><Check aria-hidden /></button>
              </span>
            </li>
          ); })}
        </ul>
      )}
      <p className="hint cal-note">{t.deadlines.note}</p>
      </aside>
      </div>
    </>
  );
}
