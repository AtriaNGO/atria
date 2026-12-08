import { autoDeadlines, deadlineStatus } from "@atria/domain";
import { Badge, PageHead } from "@atria/ui";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";

const TONE = { overdue: "bad", soon: "warn", later: "info" } as const;

export function DeadlinesPage() {
  const { org, projects } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const items = autoDeadlines(org?.fiscalYear ?? new Date().getFullYear(), projects);
  return (
    <>
      <PageHead title={t.deadlines.title} lead={t.deadlines.lead} />
      <div className="table-wrap" tabIndex={0} role="region" aria-label={t.deadlines.title}>
        <table className="at-table stack">
          <caption className="sr-only">{t.deadlines.title}</caption>
          <thead><tr><th>{t.documents.cols.date}</th><th>{t.deadlines.what}</th><th>{t.documents.cols.status}</th></tr></thead>
          <tbody>{items.map((d) => {
            const s = deadlineStatus(d.date, today);
            return (
              <tr key={d.id}>
                <th scope="row" data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</th>
                <td data-label={t.deadlines.what}>{d.label}</td>
                <td data-label={t.documents.cols.status}><Badge tone={TONE[s]}>{t.deadlines.status[s]}</Badge></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <p className="hint" style={{ marginTop: 16 }}>{t.deadlines.note}</p>
    </>
  );
}
