import { Link } from "react-router-dom";
import { attentionItems } from "@atria/domain";
import { Badge, Card, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function DashboardPage() {
  const { docs, projects, org, letters } = useStore();
  const unpaid = docs.filter((d) => !d.paid && d.kind !== "FS");
  const sum = unpaid.reduce((s, d) => s + d.amount, 0);
  const today = new Date().toISOString().slice(0, 10);
  const items = org ? attentionItems({ docs, projects, letters, fiscalYear: org.fiscalYear, today }) : [];
  const lastBackup = org ? localStorage.getItem(`atria-backup-${org.id}`) : null;
  const backupStale = !!org && docs.length > 0 && (!lastBackup || (Date.parse(today) - Date.parse(lastBackup)) / 86400000 > 14);
  return (
    <>
      <PageHead title={t.nav.dashboard} lead={t.dashboard.lead} />
      <Card>
        <h2>{t.dashboard.todoTitle}</h2>
        {backupStale && <p><Badge tone="warn">{t.common.check}</Badge> {t.dashboard.backupDue} <Link to="/ustawienia">{t.dashboard.open}</Link></p>}
        {items.length === 0 && !backupStale ? <p>{t.dashboard.todoEmpty}</p> : (
          <ul className="plain">
            {items.map((a, i) => (
              <li key={`${a.code}-${i}`}>
                <Badge tone={a.severity}>{a.severity === "bad" ? t.common.urgent : a.severity === "warn" ? t.common.check : t.common.info}</Badge>{" "}
                {t.dashboard.attention[a.code](a.params)} <Link to={a.to}>{t.dashboard.open}</Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="cards">
        <Card><div>{t.documents.unpaid}</div><div className="stat">{formatMoney(sum)}</div><p><Link to="/dokumenty">{t.dashboard.waiting(unpaid.length)}</Link></p></Card>
        <Card><div>{t.dashboard.thisYear}</div><div className="stat">{docs.length}</div></Card>
      </div>
    </>
  );
}
