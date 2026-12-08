import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Banknote, FileText, HeartHandshake, Landmark, TrendingDown, TrendingUp } from "lucide-react";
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
  // Słupki rysujemy w układzie 0–100 i rozciągamy na całą wysokość kafelka; podpisy miesięcy są tekstem pod spodem.
  const W = 120, step = W / 12, bw = 3.4;
  return (
    <div className="dash-chart-box">
      <div className="dash-chart-plot">
        <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" role="img" aria-label={t.dashboard.chartLabel} className="dash-chart">
          {months.map((m, i) => {
            const x = i * step + (step - bw * 2 - 0.6) / 2, rh = (m.revenue / max) * 100, ch = (m.cost / max) * 100;
            return (
              <g key={m.key} tabIndex={0} role="img" aria-label={`${MONTH[i]}: ${t.dashboard.revenue} ${formatMoney(m.revenue)}, ${t.dashboard.cost} ${formatMoney(m.cost)}`}
                className={sel === i ? "bar-on" : undefined} onFocus={() => setSel(i)} onBlur={() => setSel(null)} onMouseEnter={() => setSel(i)} onMouseLeave={() => setSel(null)}>
                <rect x={i * step} y={0} width={step} height={100} className="bar-hit" />
                <rect x={x} y={100 - rh} width={bw} height={rh} className="bar-rev" />
                <rect x={x + bw + 0.6} y={100 - ch} width={bw} height={ch} className="bar-cost" />
              </g>
            );
          })}
        </svg>
        {sel !== null && <p className="chart-tip" aria-hidden="true" style={sel < 2 ? { left: `${(sel / 12) * 100}%`, transform: "none" } : sel > 9 ? { left: `${((sel + 1) / 12) * 100}%`, transform: "translateX(-100%)" } : { left: `${((sel + 0.5) / 12) * 100}%` }}><strong>{MONTH[sel]}</strong><span>{t.dashboard.revenue}: {formatMoney(months[sel]!.revenue)}</span><span>{t.dashboard.cost}: {formatMoney(months[sel]!.cost)}</span></p>}
      </div>
      <div className="dash-chart-axis" aria-hidden="true">{MONTH.map((m) => <span key={m}>{m}</span>)}</div>
      <p className="legend"><span className="sw sw-rev" aria-hidden="true" />{t.dashboard.revenue} <span className="sw sw-cost" aria-hidden="true" />{t.dashboard.cost}</p>
      <div className="sr-only"><table>
        <caption>{t.dashboard.chartTable}</caption>
        <thead><tr><th scope="col">{t.dashboard.month}</th><th scope="col">{t.dashboard.revenue}</th><th scope="col">{t.dashboard.cost}</th></tr></thead>
        <tbody>{months.map((m, i) => <tr key={m.key}><th scope="row">{MONTH[i]}</th><td>{formatMoney(m.revenue)}</td><td>{formatMoney(m.cost)}</td></tr>)}</tbody>
      </table></div>
    </div>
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
  const upcoming = deadlines.filter((d) => d.date >= today && !d.done).slice(0, 3);
  const balance = (acc: string) => docs.reduce((sum, d) => sum + d.entries.reduce((x, e) => x + (e.debit === acc ? e.amount : 0) - (e.credit === acc ? e.amount : 0), 0), 0);
  const bank = balance("130"), cash = balance("100");
  const donationDocs = docs.filter((d) => d.date.startsWith(String(year)) && (d.uepik ? d.uepik.donation : d.entries.some((e) => e.credit.startsWith("701-02"))));
  const donations = donationDocs.reduce((x, d) => x + d.amount, 0), donationCount = donationDocs.length;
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
        {uepik
          ? <Card><div className="kpi-h"><HeartHandshake size={18} aria-hidden="true" />{t.dashboard.donationsYear}</div><div className="stat">{formatMoney(donations)}</div><p><Link to="/darowizny">{t.dashboard.donationsLink(donationCount)}</Link></p></Card>
          : <Card><div className="kpi-h"><Landmark size={18} aria-hidden="true" />{t.dashboard.cashTitle}</div><div className="stat">{formatMoney(bank + cash)}</div><p><Link to="/wyciag">{t.dashboard.cashLink(formatMoney(cash))}</Link></p></Card>}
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
          <div className="dash-card-h"><h2>{t.dashboard.upcoming}</h2>{overdue > 0 && <Link className="dash-overdue" to="/terminy"><Badge tone="bad">{t.dashboard.overdueCount(overdue)}</Badge></Link>}</div>
          {upcoming.length === 0 ? <p>{t.dashboard.noUpcoming}</p> : (
            <ul className="plain dash-dl">
              {upcoming.map((d) => {
                const days = Math.round((Date.parse(d.date) - Date.parse(today)) / 86400000);
                return (
                  <li key={d.id}>
                    <span className="dash-dl-date"><span className="mono">{d.date.slice(8, 10)}.{d.date.slice(5, 7)}</span><span className={`cal-dot cal-chip-${d.category}`} aria-hidden="true" /></span>
                    <span className="cell-2"><Link className="dash-dl-title" title={d.label} to={d.to ?? "/terminy"}>{d.label}</Link><span className="cell-sub">{t.deadlines.inDays(days)} · {t.deadlines.cat[d.category]}</span></span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="dash-more"><Link className="go" to="/terminy">{t.dashboard.allDeadlines}<ArrowRight aria-hidden /></Link></p>
        </Card>
        <Card className="dash-chart-card">
          <h2>{t.dashboard.chartTitle(year)}</h2>
          <Chart months={months} />
          <p className="dash-more"><Link className="go" to={uepik ? "/zestawienie" : "/wynik"}>{uepik ? t.dashboard.toStatement : t.dashboard.toResult}<ArrowRight aria-hidden /></Link></p>
        </Card>
        <Card>
          <h2>{t.dashboard.projectsTitle}</h2>
          {projects.length === 0 ? <p>{t.dashboard.noProjects} <Link to="/projekty">{t.dashboard.open}</Link></p> : (
            <ul className="plain dash-proj">
              {projects.slice(0, 2).map((p) => {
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
