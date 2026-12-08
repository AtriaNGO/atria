import { DEFAULT_CHART } from "@atria/domain";
import { PageHead } from "@atria/ui";
import { t } from "@atria/i18n";

export function ChartPage() {
  return (
    <>
      <PageHead title={t.chart.title} lead={t.chart.lead} />
      <div className="table-wrap" tabIndex={0} role="region" aria-label={t.chart.title}>
        <table className="at-table">
          <caption className="sr-only">{t.chart.title}</caption>
          <thead><tr><th>{t.trial.cols.account}</th><th>{t.trial.cols.name}</th></tr></thead>
          <tbody>{DEFAULT_CHART.map((a) => <tr key={a.number}><th scope="row" className="mono">{a.number}</th><td>{a.name}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
