import { closingEntries, DEFAULT_CHART, isClosingDoc, rzis } from "@atria/domain";
import { Badge, Button, Card, EmptyState, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function ResultPage() {
  const { docs, org, closeYear, reopenYear } = useStore();
  const closed = docs.some(isClosingDoc);
  const open = docs.filter((d) => !isClosingDoc(d));
  const entries = open.flatMap((d) => d.entries);
  const report = rzis(entries, DEFAULT_CHART);
  const preview = closingEntries(entries, DEFAULT_CHART);
  const r = t.result;

  if (entries.length === 0) {
    return (<><PageHead title={r.title} lead={r.lead} /><EmptyState title={r.emptyTitle} text={r.emptyText} /></>);
  }
  return (
    <>
      <PageHead title={r.title} lead={r.lead} />
      <div className="split">
      <div className="split-main">
      <Card className="result-sum">
        <div><p className="muted">{r.resultLabel} {org?.fiscalYear}</p><p className="mono big">{formatMoney(report.result)}</p></div>
        <Badge tone={report.result >= 0 ? "ok" : "warn"}>{report.result >= 0 ? r.surplus : r.deficit}</Badge>
      </Card>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={r.title}>
        <table className="at-table stack">
          <caption className="sr-only">{r.title}</caption>
          <thead><tr><th>{r.cols.item}</th><th className="num">{r.cols.amount}</th></tr></thead>
          <tbody>
            {report.lines.map((l) => (
              <tr key={l.code}>
                <th scope="row" data-label={r.cols.item}><span className="mono">{l.code}</span> {l.label}</th>
                <td data-label={r.cols.amount} className="num">{formatMoney(l.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      {closed ? (
        <Card>
          <h2>{r.closedTitle}</h2>
          <p>{r.closedText}</p>
          <Button variant="line" onClick={() => void reopenYear()}>{r.reopen}</Button>
        </Card>
      ) : (
        <Card>
          <h2>{r.previewTitle}</h2>
          <p>{r.previewText}</p>
          {preview.length === 0 ? <p>{r.previewEmpty}</p> : (
            <ul className="plain preview-scroll">
              {preview.map((e, i) => (
                <li key={i}>{r.debit} <span className="mono">{e.debit}</span> / {r.credit} <span className="mono">{e.credit}</span> · <span className="mono">{formatMoney(e.amount)}</span></li>
              ))}
            </ul>
          )}
          <p className="muted">{r.confirm}</p>
          <Button disabled={preview.length === 0} onClick={() => void closeYear(preview)}>{r.close}</Button>
        </Card>
      )}
      </div>
    </>
  );
}
