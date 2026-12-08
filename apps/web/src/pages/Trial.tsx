import { DEFAULT_CHART, trialBalance } from "@atria/domain";
import { EmptyState, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function TrialPage() {
  const { docs } = useStore();
  const rows = trialBalance(docs.flatMap((d) => d.entries), DEFAULT_CHART);
  return (
    <>
      <PageHead title={t.trial.title} lead={t.trial.lead} />
      {rows.length === 0 ? <EmptyState title={t.trial.emptyTitle} text={t.trial.emptyText} /> : (
        <div className="table-wrap">
          <table className="at-table stack">
            <caption className="sr-only" style={{ position: "absolute", left: -999 }}>{t.trial.title}</caption>
            <thead><tr><th>{t.trial.cols.account}</th><th>{t.trial.cols.name}</th><th className="num">{t.trial.cols.debit}</th><th className="num">{t.trial.cols.credit}</th><th className="num">{t.trial.cols.balance}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.account}>
                  <td data-label={t.trial.cols.account} className="num" style={{ textAlign: "left" }}>{r.account}</td>
                  <td data-label={t.trial.cols.name}>{r.name}</td>
                  <td data-label={t.trial.cols.debit} className="num">{formatMoney(r.debit)}</td>
                  <td data-label={t.trial.cols.credit} className="num">{formatMoney(r.credit)}</td>
                  <td data-label={t.trial.cols.balance} className="num">{r.balanceDebit ? `${formatMoney(r.balanceDebit)} Wn` : r.balanceCredit ? `${formatMoney(r.balanceCredit)} Ma` : formatMoney(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
