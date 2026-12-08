import { settlements } from "@atria/domain";
import { EmptyState, PageHead, FilterBar } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useFilters } from "../useFilters";

export function SettlementsPage() {
  const { docs } = useStore();
  const all = settlements(docs);
  const f = useFilters();
  const rows = f.apply(all, { text: (r) => [r.counterparty] });
  return (
    <>
      <PageHead title={t.settlements.title} lead={t.settlements.lead} />
      {all.length === 0 ? <EmptyState title={t.settlements.emptyTitle} text={t.settlements.emptyText} /> : (
        <>
        <FilterBar search={f.search} onSearch={f.setSearch} count={rows.length} total={all.length} onClear={f.clear} texts={{ ...t.filters, search: t.filters.searchCounterparty }} />
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.settlements.title}>
          <table className="at-table stack">
            <caption className="sr-only">{t.settlements.title}</caption>
            <thead><tr><th>{t.documents.cols.counterparty}</th><th className="num">{t.settlements.payable}</th><th className="num">{t.settlements.receivable}</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.counterparty}>
                <th scope="row" style={{ font: "400 16px var(--font-sans)" }}>{r.counterparty}</th>
                <td data-label={t.settlements.payable} className="num">{formatMoney(r.payable)}</td>
                <td data-label={t.settlements.receivable} className="num">{formatMoney(r.receivable)}</td>
              </tr>))}</tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
