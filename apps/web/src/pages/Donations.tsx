import { Card, EmptyState, PageHead, FilterBar } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useDocActions } from "../DocActions";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

export function DonationsPage() {
  const { docs, org } = useStore();
  const uepik = org?.regime === "uepik";
  // Pełne księgi: zapisy na koncie 701-02. UEPiK: przychody oznaczone jako darowizna.
  const rows = uepik
    ? docs.filter((d) => d.uepik?.revenue && d.uepik.donation).map((d) => ({ d, amount: d.amount }))
    : docs.flatMap((d) => d.entries.filter((e) => e.credit.startsWith("701-02")).map((e) => ({ d, amount: e.amount })));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const f = useFilters();
  const acts = useDocActions();
  const shown = f.apply([...rows].sort((a, b) => b.d.date.localeCompare(a.d.date)), { text: (r) => [r.d.number, r.d.counterparty, r.d.description], date: (r) => r.d.date, amount: (r) => r.amount });
  const sm = useShowMore(shown);
  return (
    <>
      <PageHead title={t.donations.title} lead={t.donations.lead} />
      {rows.length === 0 ? <EmptyState title={t.donations.emptyTitle} text={uepik ? t.donations.emptyTextUepik : t.donations.emptyText} /> : (
        <>
          <div className="cards kpi">
            <Card><div className="kpi-h">{t.donations.total}</div><div className="stat">{formatMoney(total)}</div></Card>
            <Card><div className="kpi-h">{t.donations.count}</div><div className="stat">{rows.length}</div></Card>
            <Card><div className="kpi-h">{t.donations.donors}</div><div className="stat">{new Set(rows.map((r) => r.d.counterparty)).size}</div></Card>
            <Card><div className="kpi-h">{t.donations.largest}</div><div className="stat">{formatMoney(Math.max(...rows.map((r) => r.amount)))}</div></Card>
          </div>
          <FilterBar search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts} count={shown.length} total={rows.length} onClear={f.clear} texts={t.filters} />
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.donations.title} style={{ ["--table-offset" as string]: "500px" }}>
            <table className="at-table stack">
              <caption className="sr-only">{t.donations.title}</caption>
              <thead><tr><th>{t.documents.cols.date}</th><th>{t.documents.cols.number}</th><th>{t.donations.donor}</th><th>{t.donations.what}</th><th className="num">{t.documents.cols.amount}</th><th><span className="sr-only">{t.edit.title}</span></th></tr></thead>
              <tbody>{sm.visible.map(({ d, amount }, i) => (
                <tr key={i}>
                  <th scope="row" data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</th>
                  <td data-label={t.documents.cols.number} className="mono">{d.number}</td>
                  <td data-label={t.donations.donor}>{d.counterparty || "–"}</td>
                  <td data-label={t.donations.what}>{d.description || "–"}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(amount)}</td>
                  <td className="actions">{acts.buttons(d)}</td>
                </tr>))}</tbody>
            </table>{sm.more}
          </div>
        </>
      )}
      {acts.dialogs}
    </>
  );
}
