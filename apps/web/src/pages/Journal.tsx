import { journal } from "@atria/domain";
import { EmptyState, PageHead, FilterBar } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useDocActions } from "../DocActions";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

export function JournalPage() {
  const { docs } = useStore();
  const rows = journal(docs);
  const f = useFilters();
  const acts = useDocActions();
  const byNumber = new Map(docs.map((d) => [d.number, d]));
  const shown = f.apply(rows, { text: (r) => [r.number, r.debit, r.credit], date: (r) => r.date, amount: (r) => r.amount });
  const sm = useShowMore(shown);
  return (
    <>
      <PageHead title={t.journal.title} lead={t.journal.lead} />
      {rows.length === 0 ? <EmptyState title={t.trial.emptyTitle} text={t.trial.emptyText} /> : (
        <>
        <FilterBar search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts} count={shown.length} total={rows.length} onClear={f.clear} texts={{ ...t.filters, search: t.filters.searchJournal }} />
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.journal.title} style={{ ["--table-offset" as string]: "380px" }}>
          <table className="at-table stack jr-table">
            <caption className="sr-only">{t.journal.title}</caption>
            <thead><tr><th>{t.documents.cols.date}</th><th>{t.documents.cols.number}</th><th>{t.journal.debit}</th><th>{t.journal.credit}</th><th className="num">{t.documents.cols.amount}</th><th><span className="sr-only">{t.edit.title}</span></th></tr></thead>
            <tbody>
              {sm.visible.map((r, i) => (
                <tr key={i}>
                  <td data-label={t.documents.cols.date} className="mono">{formatDate(r.date)}</td>
                  <td data-label={t.documents.cols.number} className="mono">{r.number}</td>
                  <td data-label={t.journal.debit} className="mono">{r.debit}</td>
                  <td data-label={t.journal.credit} className="mono">{r.credit}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(r.amount)}</td>
                  <td className="actions">{byNumber.get(r.number) && acts.buttons(byNumber.get(r.number)!)}</td>
                </tr>
              ))}
            </tbody>
          </table>{sm.more}
        </div>
        </>
      )}
      {acts.dialogs}
    </>
  );
}
