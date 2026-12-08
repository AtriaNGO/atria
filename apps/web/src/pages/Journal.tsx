import { journal } from "@atria/domain";
import { EmptyState, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function JournalPage() {
  const { docs } = useStore();
  const rows = journal(docs);
  return (
    <>
      <PageHead title={t.journal.title} lead={t.journal.lead} />
      {rows.length === 0 ? <EmptyState title={t.trial.emptyTitle} text={t.trial.emptyText} /> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.journal.title}>
          <table className="at-table stack">
            <caption className="sr-only">{t.journal.title}</caption>
            <thead><tr><th>{t.documents.cols.date}</th><th>{t.documents.cols.number}</th><th>{t.journal.debit}</th><th>{t.journal.credit}</th><th className="num">{t.documents.cols.amount}</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td data-label={t.documents.cols.date} className="mono">{formatDate(r.date)}</td>
                  <td data-label={t.documents.cols.number} className="mono">{r.number}</td>
                  <td data-label={t.journal.debit} className="mono">{r.debit}</td>
                  <td data-label={t.journal.credit} className="mono">{r.credit}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
