import { EmptyState, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function DonationsPage() {
  const { docs } = useStore();
  const rows = docs.flatMap((d) => d.entries.filter((e) => e.credit.startsWith("701-02")).map((e) => ({ d, e })));
  const total = rows.reduce((s, r) => s + r.e.amount, 0);
  return (
    <>
      <PageHead title={t.donations.title} lead={t.donations.lead} />
      {rows.length === 0 ? <EmptyState title={t.donations.emptyTitle} text={t.donations.emptyText} /> : (
        <>
          <p>{t.donations.total}: <strong className="mono">{formatMoney(total)}</strong></p>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.donations.title}>
            <table className="at-table stack">
              <caption className="sr-only">{t.donations.title}</caption>
              <thead><tr><th>{t.documents.cols.date}</th><th>{t.documents.cols.number}</th><th className="num">{t.documents.cols.amount}</th></tr></thead>
              <tbody>{rows.map(({ d, e }, i) => (
                <tr key={i}>
                  <th scope="row" data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</th>
                  <td data-label={t.documents.cols.number} className="mono">{d.number}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(e.amount)}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
