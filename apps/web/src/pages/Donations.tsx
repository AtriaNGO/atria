import { Card, EmptyState, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function DonationsPage() {
  const { docs, org } = useStore();
  const uepik = org?.regime === "uepik";
  // Pełne księgi: zapisy na koncie 701-02. UEPiK: przychody oznaczone jako darowizna.
  const rows = uepik
    ? docs.filter((d) => d.uepik?.revenue && d.uepik.donation).map((d) => ({ d, amount: d.amount }))
    : docs.flatMap((d) => d.entries.filter((e) => e.credit.startsWith("701-02")).map((e) => ({ d, amount: e.amount })));
  const total = rows.reduce((s, r) => s + r.amount, 0);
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
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.donations.title} style={{ ["--table-offset" as string]: "400px" }}>
            <table className="at-table stack">
              <caption className="sr-only">{t.donations.title}</caption>
              <thead><tr><th>{t.documents.cols.date}</th><th>{t.documents.cols.number}</th><th>{t.donations.donor}</th><th>{t.donations.what}</th><th className="num">{t.documents.cols.amount}</th></tr></thead>
              <tbody>{rows.map(({ d, amount }, i) => (
                <tr key={i}>
                  <th scope="row" data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</th>
                  <td data-label={t.documents.cols.number} className="mono">{d.number}</td>
                  <td data-label={t.donations.donor}>{d.counterparty || "–"}</td>
                  <td data-label={t.donations.what}>{d.description || "–"}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(amount)}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
