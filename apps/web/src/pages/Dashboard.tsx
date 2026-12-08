import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Banknote, CalendarClock, FileText, TrendingDown, TrendingUp } from "lucide-react";
import { attentionItems, budgetReport, deadlineStatus, isClosingDoc, isProjectCost, settlements, type Document } from "@atria/domain";
import { Badge, Card, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useDeadlineItems } from "../useDeadlines";

type Month = { key: string; revenue: number; cost: number };

/** Przychody i koszty w miesiącach: z dekretów (pełne księgi) albo z kategorii wpisu (UEPiK). */
function monthly(docs: Document[], year: number): Month[] {
  const months: Month[] = Array.from({ length: 12 }, (_, i) => ({ key: `${year}-${String(i + 1).padStart(2, "0")}`, revenue: 0, cost: 0 }));
  for (const d of docs) {
    if (isClosingDoc(d)) continue;
    const m = months.find((x) => x.key === d.date.slice(0, 7));
    if (!m) continue;
    if (d.uepik) {
      if (d.uepik.revenue) m.revenue += d.amount;
      if (d.uepik.cost) m.cost += d.amount;
    } else {
      for (const e of d.entries) {
        if (e.credit.startsWith("7")) m.revenue += e.amount;
        if (e.debit.startsWith("4")) m.cost += e.amount;
      }
    }
  }
  return months;
}

const MONTH = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

function Chart({ months }: { months: Month[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(1, ...months.flatMap((m) => [m.revenue, m.cost]));
  const H = 120, W = 480, bw = 14, step = W / 12;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H + 20}`} role="img" aria-label={t.dashboard.chartLabel} className="dash-chart">
        {months.map((m, i) => {
          const x = i * step + 4, rh = (m.revenue / max) * H, ch = (m.cost / max) * H;
          return (
            <g key={m.key} tabIndex={0} role="img" aria-label={`${MONTH[i]}: ${t.dashboard.revenue} ${formatMoney(m.revenue)}, ${t.dashboard.cost} ${formatMoney(m.cost)}`}
              className={sel === i ? "bar-on" : undefined} onFocus={() => setSel(i)} onBlur={() => setSel(null)} onMouseEnter={() => setSel(i)} onMouseLeave={() => setSel(null)}>
              <rect x={x} y={H - rh} width={bw} height={rh} rx={2} className="bar-rev"><title>{`${MONTH[i]}: ${t.dashboard.revenue} ${formatMoney(m.revenue)}`}</title></rect>
              <rect x={x + bw + 2} y={H - ch} width={bw} height={ch} rx={2} className="bar-cost"><title>{`${MONTH[i]}: ${t.dashboard.cost} ${formatMoney(m.cost)}`}</title></rect>
              <text x={x + bw} y={H + 14} textAnchor="middle" className="axis">{MONTH[i]}</text>
            </g>
          );
        })}
        <line x1="0" x2={W} y1={H} y2={H} className="axis-line" />
      </svg>
      <p className="chart-read" aria-hidden="true">{sel === null ? t.dashboard.chartHint : `${MONTH[sel]}: ${t.dashboard.revenue} ${formatMoney(months[sel]!.revenue)} · ${t.dashboard.cost} ${formatMoney(months[sel]!.cost)}`}</p>
      <p className="legend"><span className="sw sw-rev" aria-hidden="true" />{t.dashboard.revenue} <span className="sw sw-cost" aria-hidden="true" />{t.dashboard.cost}</p>
      <details className="chart-table">
        <summary>{t.dashboard.chartTable}</summary>
        <table>
          <thead><tr><th scope="col">{t.dashboard.month}</th><th scope="col" className="num">{t.dashboard.revenue}</th><th scope="col" className="num">{t.dashboard.cost}</th></tr></thead>
          <tbody>{months.map((m, i) => <tr key={m.key}><th scope="row">{MONTH[i]}</th><td className="num">{formatMoney(m.revenue)}</td><td className="num">{formatMoney(m.cost)}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  );
}

export function DashboardPage() {
  const { docs, projects, org, letters, doneDeadlines } = useStore();
  const deadlines = useDeadlineItems();
  const today = new Date().toISOString().slice(0, 10);
  const year = org?.fiscalYear ?? new Date().getFullYear();
  const items = org ? attentionItems({ docs, projects, letters, fiscalYear: org.fiscalYear, today, done: doneDeadlines }) : [];
  const lastBackup = org ? localStorage.getItem(`atria-backup-${org.id}`) : null;
  const backupStale = !!org && docs.length > 0 && (!lastBackup || (Date.parse(today) - Date.parse(lastBackup)) / 86400000 > 14);
  const months = monthly(docs, year);
  const revenue = months.reduce((s, m) => s + m.revenue, 0);
  const cost = months.reduce((s, m) => s + m.cost, 0);
  const uepik = org?.regime === "uepik";
  const unpaid = docs.filter((d) => !d.paid && d.kind === "FZ");
  const payable = unpaid.reduce((s, d) => s + d.amount, 0);
  const rec = settlements(docs).reduce((s, x) => s + x.receivable, 0);
  const grant = projects.reduce((s, p) => s + p.grant, 0);
  const upcoming = deadlines.filter((d) => d.date >= today && !d.done).slice(0, 4);
  const overdue = deadlines.filter((d) => !d.done && d.date < today && deadlineStatus(d.date, today) === "overdue").length;
  const recent = [...docs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);
  const firstPay = items.slice(0, backupStale ? 2 : 3);
  return (
    <>
      <PageHead title={t.nav.dashboard} lead={t.dashboard.lead}
        actions={<Link className="at-btn at-btn-accent" to="/dokumenty">{t.dashboard.newDoc}</Link>} />
      <div className="cards kpi">
        <Card><div className="kpi-h"><TrendingUp size={18} aria-hidden="true" />{t.dashboard.revenue}</div><div className="stat">{formatMoney(revenue)}</div><p className="muted">{t.dashboard.inYear(year)}</p></Card>
        <Card><div className="kpi-h"><TrendingDown size={18} aria-hidden="true" />{t.dashboard.cost}</div><div className="stat">{formatMoney(cost)}</div><p className="muted">{t.dashboard.result}: <strong className="mono">{formatMoney(revenue - cost)}</strong></p></Card>
        <Card><div className="kpi-h"><Banknote size={18} aria-hidden="true" />{uepik ? t.dashboard.grants : t.documents.unpaid}</div><div className="stat">{formatMoney(uepik ? grant : payable)}</div>
          <p>{uepik ? <Link to="/projekty">{t.dashboard.projectsCount(projects.length)}</Link> : <Link to="/dokumenty?filtr=do-zaplaty">{t.dashboard.waiting(unpaid.length)}</Link>}</p></Card>
        <Card><div className="kpi-h"><CalendarClock size={18} aria-hidden="true" />{t.dashboard.deadlines}</div><div className="stat">{upcoming.length ? upcoming[0]!.date.slice(8, 10) + "." + upcoming[0]!.date.slice(5, 7) : "–"}</div>
          <p>{overdue > 0 ? <Badge tone="bad">{t.dashboard.overdueCount(overdue)}</Badge> : <Link to="/terminy">{t.dashboard.nextDeadline}</Link>}</p></Card>
      </div>
      <div className="dash-grid">
        <Card className="dash-todo">
          <h2>{t.dashboard.todoTitle}</h2>
          {firstPay.length === 0 && !backupStale ? <p>{t.dashboard.todoEmpty}</p> : (
            <ul className="plain dash-list">
              {backupStale && <li><Badge tone="warn">{t.common.check}</Badge><span>{t.dashboard.backupDue}</span><Link className="at-btn at-btn-line at-btn-sm" to="/ustawienia">{t.dashboard.open}</Link></li>}
              {firstPay.map((a, i) => (
                <li key={`${a.code}-${i}`}>
                  <Badge tone={a.severity}>{a.severity === "bad" ? t.common.urgent : a.severity === "warn" ? t.common.check : t.common.info}</Badge>
                  <span>{t.dashboard.attention[a.code](a.params)}</span><Link className="at-btn at-btn-line at-btn-sm" to={a.to}>{t.dashboard.open}</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="dash-cal">
          <h2>{t.dashboard.upcoming}</h2>
          {upcoming.length === 0 ? <p>{t.dashboard.noUpcoming}</p> : (
            <ul className="plain dash-list">
              {upcoming.slice(0, 3).map((d) => (
                <li key={d.id}><span className={`cal-dot cal-chip-${d.category}`} aria-hidden="true" /><span className="mono">{d.date.slice(8, 10)}.{d.date.slice(5, 7)}</span><Link className="grow" title={d.label} to={d.to ?? "/terminy"}>{d.label}</Link></li>
              ))}
            </ul>
          )}
          <p className="dash-more"><Link className="go" to="/terminy">{t.dashboard.allDeadlines}<ArrowRight aria-hidden /></Link></p>
        </Card>
        <Card className="dash-chart-card">
          <h2>{t.dashboard.chartTitle(year)}</h2>
          <Chart months={months} />
        </Card>
        <Card>
          <h2>{t.dashboard.projectsTitle}</h2>
          {projects.length === 0 ? <p>{t.dashboard.noProjects} <Link to="/projekty">{t.dashboard.open}</Link></p> : (
            <ul className="plain dash-proj">
              {projects.slice(0, 3).map((p) => {
                const spent = budgetReport(p.lines, p.shiftPercent, p.shiftMode, docs.filter((d) => d.projectId === p.id && isProjectCost(d))).reduce((s, l) => s + l.spent, 0);
                const pct = p.grant > 0 ? Math.min(100, Math.round((spent / p.grant) * 100)) : 0;
                const span = Date.parse(p.end) - Date.parse(p.start);
                const time = span > 0 ? Math.max(0, Math.min(100, Math.round(((Date.parse(today) - Date.parse(p.start)) / span) * 100))) : 0;
                return (
                  <li key={p.id} className="proj-row">
                    <Link className="proj-name" to="/projekty">{p.name}</Link>
                    <div className="at-bar" role="img" aria-label={`${p.name}: ${t.dashboard.spentPct(pct, time)}`}><span style={{ width: `${pct}%` }} /></div>
                    <div className="at-meta"><span>{formatMoney(spent)}</span><span>{formatMoney(p.grant)}</span></div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="dash-more"><Link className="go" to="/projekty">{t.dashboard.allProjects}<ArrowRight aria-hidden /></Link></p>
        </Card>
        <Card>
          <h2>{t.dashboard.money}</h2>
          <dl className="kv">
            <dt>{t.dashboard.toPay}</dt><dd className="mono">{formatMoney(payable)}</dd>
            <dt>{t.dashboard.toReceive}</dt><dd className="mono">{formatMoney(rec)}</dd>
          </dl>
          <h3 className="dash-sub"><FileText size={16} aria-hidden="true" /> {t.dashboard.recent}</h3>
          {recent.length === 0 ? <p>{t.dashboard.noDocs}</p> : (
            <ul className="plain dash-list">
              {recent.map((d) => <li key={d.id}><span className="mono">{d.number}</span><span>{d.counterparty || d.description}</span><span className="mono muted">{formatMoney(d.amount)}</span></li>)}
            </ul>
          )}
          <p className="dash-more dash-more-2"><Link className="go" to="/dokumenty">{t.dashboard.allDocs}<ArrowRight aria-hidden /></Link><Link className="go" to="/rozrachunki">{t.dashboard.settlements}<ArrowRight aria-hidden /></Link></p>
        </Card>
      </div>
    </>
  );
}
