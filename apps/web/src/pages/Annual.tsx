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

const TABS = ["balance", "result", "notes", "resolution"] as const;

export function AnnualPage() {
  const { docs, org, updateOrg } = useStore();
  const [notes, setNotes] = useState(org?.reportNotes ?? "");
  const [tab, setTab] = useState<(typeof TABS)[number]>("balance");
  useEffect(() => setNotes(org?.reportNotes ?? ""), [org?.id, org?.reportNotes]);
  if (!org) return null;
  const all = docs.flatMap((d) => d.entries);
  const sheet = balanceSheet(all, DEFAULT_CHART);
  const closed = docs.some(isClosingDoc);
  // RZiS liczymy bez dokumentu zamknięcia, żeby wynik był widoczny także po zamknięciu roku.
  const report = rzis(docs.filter((d) => !isClosingDoc(d)).flatMap((d) => d.entries), DEFAULT_CHART);
  const issues = reportIssues({ sheet, closed, hasEntries: all.length > 0, krs: org.krs, notes });
  const resolution = t.annual.resolutionText(org.name, org.fiscalYear, formatMoney(sheet.totalAssets), formatMoney(Math.abs(report.result)), report.result >= 0);
  const tabLabel = { balance: t.annual.balance, result: t.annual.resultTitle, notes: t.annual.notes, resolution: t.annual.resolution };
  return (
    <>
      <PageHead title={t.annual.title} lead={t.annual.lead} actions={<Button variant="line" onClick={() => window.print()}>{t.annual.print}</Button>} />
      <Card className="no-print annual-checks">
        <h2>{t.annual.checks}</h2>
        {issues.length === 0 ? <p>{t.annual.ready}</p> : (
          <ul className="plain">{issues.map((i) => <li key={i.code}><Badge tone={i.severity}>{i.severity === "bad" ? "Pilne" : "Sprawdź"}</Badge> {t.annual.issues[i.code]}</li>)}</ul>
        )}
        <p className="muted">{t.annual.deadlineNote}</p>
      </Card>
      <div className="at-seg proj-tabs no-print" role="group" aria-label={t.annual.title}>
        {TABS.map((k) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{tabLabel[k]}</button>)}
      </div>
      <section className={tab === "balance" ? "" : "tab-hidden"} aria-label={tabLabel.balance}>
        <h2 className="print-only">{t.annual.balance} {org.name}, {org.fiscalYear}</h2>
        <div className="two-col">
          <Lines title={t.annual.assets} lines={sheet.assets} total={sheet.totalAssets} />
          <Lines title={t.annual.passives} lines={sheet.passives} total={sheet.totalPassives} />
        </div>
      </section>
      <section className={tab === "result" ? "" : "tab-hidden"} aria-label={tabLabel.result}>
        <h2 className="print-only">{t.annual.resultTitle}</h2>
        <Lines title={t.annual.resultTitle} lines={report.lines.map((l) => ({ code: l.code, label: l.label, amount: l.amount }))} />
      </section>
      <section className={tab === "notes" ? "" : "tab-hidden"} aria-label={tabLabel.notes}>
        <h2 className="print-only">{t.annual.notes}</h2>
        <div className="at-field no-print">
          <label htmlFor="notes">{t.annual.notes}</label>
          <textarea id="notes" rows={8} value={notes} aria-describedby="notes-h" onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== (org.reportNotes ?? "") && void updateOrg({ reportNotes: notes })} />
          <small id="notes-h">{t.annual.notesHint}</small>
        </div>
        <p className="print-only" style={{ whiteSpace: "pre-wrap" }}>{notes}</p>
      </section>
      <section className={tab === "resolution" ? "" : "tab-hidden"} aria-label={tabLabel.resolution}>
        <h2 className="print-only">{t.annual.resolution}</h2>
        <pre className="resolution">{resolution}</pre>
      </section>
    </>
  );
}
