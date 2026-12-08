import { useMemo, useState } from "react";
import { uepikIncome, uepikPeriod, uepikRows, type UepikSums } from "@atria/domain";
import { Button, Card, EmptyState, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

const COLS = ["c7", "c8", "c9", "c10", "c11", "c12"] as const;

export function UepikStatementPage() {
  const { docs, org } = useStore();
  const rows = useMemo(() => uepikRows(docs), [docs]);
  const year = org?.fiscalYear ?? new Date().getFullYear();
  const [month, setMonth] = useState(() => `${year}-${new Date().toISOString().slice(5, 7)}`);
  if (rows.length === 0) return (<><PageHead title={t.uepik.statementTitle} lead={t.uepik.statementLead} /><EmptyState title={t.uepik.emptyTitle} text={t.uepik.emptyText} /></>);
  const shown = rows.filter((r) => r.date.startsWith(month));
  const { period, ytd } = uepikPeriod(rows, month);
  const sumRow = (label: string, s: UepikSums) => (
    <tr><th scope="row" colSpan={5}>{label}</th>{COLS.map((c) => <td key={c} className="num"><strong>{formatMoney(s[c])}</strong></td>)}</tr>
  );
  /** Komórki zaczynające się od =, +, -, @ Excel uruchomiłby jako formułę, więc dopisujemy apostrof. */
  const safeCell = (v: string) => (/^[=+\-@	]/.test(v) && !/^-?[0-9]+(,[0-9]+)?$/.test(v) ? `'${v}` : v);
  const csv = () => {
    const head = ["Lp", "Data", "Nr dowodu", "Kontrahent", "Opis", ...COLS.map((c) => t.uepik[c])];
    const lines = rows.map((r) => [r.lp, r.date, r.number, r.counterparty, r.description, ...COLS.map((c) => (r[c] / 100).toFixed(2).replace(".", ","))]);
    const text = [head, ...lines].map((l) => l.map((x) => `"${safeCell(String(x)).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
    a.download = `zestawienie-${year}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <>
      <PageHead title={t.uepik.statementTitle} lead={t.uepik.statementLead} actions={<Button variant="line" onClick={csv}>{t.uepik.export}</Button>} />
      <div className="at-field" style={{ maxWidth: 240 }}><label htmlFor="mo">{t.uepik.month}</label><input id="mo" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={t.uepik.statementTitle}>
        <table className="at-table">
          <caption className="sr-only">{t.uepik.statementTitle}</caption>
          <thead><tr><th>{t.uepik.lp}</th><th>{t.uepik.dateCol}</th><th>{t.uepik.doc}</th><th>{t.uepik.who}</th><th>{t.uepik.what}</th>{COLS.map((c) => <th key={c} className="num">{t.uepik[c]}</th>)}</tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={11}>{t.uepik.emptyMonth}</td></tr>}
            {shown.map((r) => (
              <tr key={r.lp}>
                <th scope="row" className="mono">{r.lp}</th><td className="mono">{formatDate(r.date)}</td><td className="mono">{r.number}</td><td>{r.counterparty}</td><td>{r.description}</td>
                {COLS.map((c) => <td key={c} className="num">{r[c] ? formatMoney(r[c]) : ""}</td>)}
              </tr>))}
            {sumRow(t.uepik.period, period)}
            {sumRow(t.uepik.ytd, ytd)}
          </tbody>
        </table>
      </div>
      <Card>
        <p className="muted">{t.uepik.income}</p>
        <p className="mono big">{formatMoney(uepikIncome(ytd))}</p>
        <p className="muted">{t.uepik.incomeNote}</p>
      </Card>
    </>
  );
}
