import { Link, useParams } from "react-router-dom";
import { accountName, DEFAULT_CHART } from "@atria/domain";
import { Button, Card, EmptyState, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

/** Opis dokumentu księgowego do wydruku i podpisu (dekret, projekt, miejsca na podpisy). */
export function DocumentCardPage() {
  const { id } = useParams();
  const { docs, projects, org } = useStore();
  const doc = docs.find((d) => d.id === id);
  if (!doc) return <EmptyState title={t.docCard.notFound} text="" action={<Link to="/dokumenty">{t.docCard.back}</Link>} />;
  const project = projects.find((p) => p.id === doc.projectId);
  const line = project?.lines.find((l) => l.id === doc.lineId);
  const row = (label: string, value: string) => <tr><th scope="row">{label}</th><td>{value}</td></tr>;
  return (
    <>
      <PageHead title={`${t.docCard.title} ${doc.number}`} lead={org?.name} actions={<div className="actions no-print"><Button variant="accent" onClick={() => window.print()}>{t.docCard.print}</Button><Link to="/dokumenty">{t.docCard.back}</Link></div>} />
      <Card>
        <table className="at-table">
          <tbody>
            {row(t.documents.cols.number, doc.number)}
            {row(t.docCard.dateBooked, formatDate(doc.date))}
            {row(t.docCard.counterparty, doc.counterparty || t.docCard.none)}
            {row(t.docCard.what, doc.description || t.docCard.none)}
            {row(t.docCard.amount, formatMoney(doc.amount))}
            {row(t.docCard.project, project ? `${project.name}${line ? `, ${line.name}` : ""}` : t.docCard.none)}
          </tbody>
        </table>
        <h2>{t.docCard.entries}</h2>
        {doc.entries.length === 0 ? <p className="muted">{t.docCard.uepikNote}</p> : (
          <table className="at-table stack">
            <thead><tr><th>{t.docCard.debit}</th><th>{t.docCard.credit}</th><th className="num">{t.docCard.amount}</th></tr></thead>
            <tbody>{doc.entries.map((e, i) => (
              <tr key={i}><td data-label={t.docCard.debit}>{e.debit} {accountName(DEFAULT_CHART, e.debit)}</td><td data-label={t.docCard.credit}>{e.credit} {accountName(DEFAULT_CHART, e.credit)}</td><td className="num" data-label={t.docCard.amount}>{formatMoney(e.amount)}</td></tr>
            ))}</tbody>
          </table>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 24, marginTop: 48 }}>
          {t.docCard.signatures.map((s) => <div key={s} style={{ borderTop: "1px solid var(--ink)", paddingTop: 8 }} className="muted">{s}</div>)}
        </div>
      </Card>
    </>
  );
}
