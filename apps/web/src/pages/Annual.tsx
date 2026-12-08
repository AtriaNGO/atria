import { useEffect, useState } from "react";
import { balanceSheet, DEFAULT_CHART, isClosingDoc, reportIssues, rzis, type ReportLine } from "@atria/domain";
import { Badge, Button, Card, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

function Lines({ title, lines, total }: { title: string; lines: ReportLine[]; total?: number }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={title}>
      <table className="at-table">
        <caption>{title}</caption>
        <thead><tr><th>{t.annual.item}</th><th className="num">{t.annual.amount}</th></tr></thead>
        <tbody>
          {lines.map((l) => <tr key={l.code + l.label}><th scope="row"><span className="mono">{l.code}</span> {l.label}</th><td className="num">{formatMoney(l.amount)}</td></tr>)}
          {total !== undefined && <tr><th scope="row">{t.annual.total}</th><td className="num"><strong>{formatMoney(total)}</strong></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function AnnualPage() {
  const { docs, org, updateOrg } = useStore();
  const [notes, setNotes] = useState(org?.reportNotes ?? "");
  useEffect(() => setNotes(org?.reportNotes ?? ""), [org?.id, org?.reportNotes]);
  if (!org) return null;
  const all = docs.flatMap((d) => d.entries);
  const sheet = balanceSheet(all, DEFAULT_CHART);
  const closed = docs.some(isClosingDoc);
  // RZiS liczymy bez dokumentu zamknięcia, żeby wynik był widoczny także po zamknięciu roku.
  const report = rzis(docs.filter((d) => !isClosingDoc(d)).flatMap((d) => d.entries), DEFAULT_CHART);
  const issues = reportIssues({ sheet, closed, hasEntries: all.length > 0, krs: org.krs, notes });
  const resolution = t.annual.resolutionText(org.name, org.fiscalYear, formatMoney(sheet.totalAssets), formatMoney(Math.abs(report.result)), report.result >= 0);
  return (
    <>
      <PageHead title={t.annual.title} lead={t.annual.lead} actions={<Button variant="line" onClick={() => window.print()}>{t.annual.print}</Button>} />
      <Card className="no-print">
        <h2>{t.annual.checks}</h2>
        {issues.length === 0 ? <p>{t.annual.ready}</p> : (
          <ul className="plain">{issues.map((i) => <li key={i.code}><Badge tone={i.severity}>{i.severity === "bad" ? "Pilne" : "Sprawdź"}</Badge> {t.annual.issues[i.code]}</li>)}</ul>
        )}
        <p className="muted">{t.annual.deadlineNote}</p>
      </Card>
      <h2>{t.annual.balance} {org.name}, {org.fiscalYear}</h2>
      <Lines title={t.annual.assets} lines={sheet.assets} total={sheet.totalAssets} />
      <Lines title={t.annual.passives} lines={sheet.passives} total={sheet.totalPassives} />
      <h2>{t.annual.resultTitle}</h2>
      <Lines title={t.annual.resultTitle} lines={report.lines.map((l) => ({ code: l.code, label: l.label, amount: l.amount }))} />
      <h2>{t.annual.notes}</h2>
      <div className="at-field no-print">
        <label htmlFor="notes">{t.annual.notes}</label>
        <textarea id="notes" rows={6} value={notes} aria-describedby="notes-h" onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== (org.reportNotes ?? "") && void updateOrg({ reportNotes: notes })} />
        <small id="notes-h">{t.annual.notesHint}</small>
      </div>
      <p className="print-only" style={{ whiteSpace: "pre-wrap" }}>{notes}</p>
      <h2>{t.annual.resolution}</h2>
      <pre className="resolution">{resolution}</pre>
    </>
  );
}
