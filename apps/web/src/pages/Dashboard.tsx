import { Link } from "react-router-dom";
import { Card, PageHead } from "@atria/ui";
import { formatMoney } from "@atria/i18n";
import { useStore } from "../store";

export function DashboardPage() {
  const { docs } = useStore();
  const unpaid = docs.filter((d) => !d.paid);
  const sum = unpaid.reduce((s, d) => s + d.amount, 0);
  return (
    <>
      <PageHead title="Pulpit" lead="Co jest do zrobienia teraz." />
      <div className="cards">
        <Card><div>Do zapłaty</div><div className="stat">{formatMoney(sum)}</div><p><Link to="/dokumenty">{unpaid.length} faktur czeka na zapłatę</Link></p></Card>
        <Card><div>Dokumenty w tym roku</div><div className="stat">{docs.length}</div></Card>
      </div>
    </>
  );
}
