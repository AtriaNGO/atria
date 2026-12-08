import { Link } from "react-router-dom";
import { Card, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

export function DashboardPage() {
  const { docs } = useStore();
  const unpaid = docs.filter((d) => !d.paid);
  const sum = unpaid.reduce((s, d) => s + d.amount, 0);
  return (
    <>
      <PageHead title={t.nav.dashboard} lead={t.dashboard.lead} />
      <div className="cards">
        <Card><div>{t.documents.unpaid}</div><div className="stat">{formatMoney(sum)}</div><p><Link to="/dokumenty">{t.dashboard.waiting(unpaid.length)}</Link></p></Card>
        <Card><div>{t.dashboard.thisYear}</div><div className="stat">{docs.length}</div></Card>
      </div>
    </>
  );
}
