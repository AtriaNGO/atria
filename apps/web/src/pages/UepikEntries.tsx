import { useState } from "react";
import { parseMoney, validateUepikEntry, type UepikCost, type UepikRevenue } from "@atria/domain";
import { Badge, Button, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

const today = () => new Date().toISOString().slice(0, 10);

function NewEntry({ onClose }: { onClose: () => void }) {
  const { addUepikEntry, org } = useStore();
  const [dir, setDir] = useState<"revenue" | "cost">("cost");
  const [v, setV] = useState({ number: "", date: today(), counterparty: "", address: "", description: "", amount: "", revenue: "nonpaid" as UepikRevenue, cost: "deductible" as UepikCost });
  const [touched, setTouched] = useState(false);
  const amount = parseMoney(v.amount) ?? 0;
  const errs = validateUepikEntry({ date: v.date, number: v.number, amount, revenue: dir === "revenue" ? v.revenue : undefined, cost: dir === "cost" ? v.cost : undefined }, org?.fiscalYear ?? 0);
  const msg = (k: string, text: string) => (touched && errs.includes(k as never) ? text : null);
  return (
    <Sheet title={t.uepik.newTitle} titleId="ue" onClose={onClose}>
      <form noValidate onSubmit={async (e) => {
        e.preventDefault();
        if (errs.length) return setTouched(true);
        await addUepikEntry({
          number: v.number.trim(), date: v.date, counterparty: v.counterparty.trim(), description: v.description.trim(), amount,
          uepik: dir === "revenue" ? { revenue: v.revenue, address: v.address.trim() } : { cost: v.cost, address: v.address.trim() },
        });
        onClose();
      }}>
        <div className="at-field"><label htmlFor="ud">{t.uepik.direction}</label>
          <select id="ud" value={dir} onChange={(e) => setDir(e.target.value as "revenue" | "cost")}><option value="cost">{t.uepik.cost}</option><option value="revenue">{t.uepik.revenue}</option></select></div>
        <Field label={t.uepik.number} value={v.number} error={msg("number", t.form.errRequired)} onChange={(e) => setV({ ...v, number: e.target.value })} />
        <Field label={t.uepik.date} type="date" value={v.date} error={msg("date", t.uepik.errDate)} onChange={(e) => setV({ ...v, date: e.target.value })} />
        <Field label={t.uepik.amount} mono inputMode="decimal" value={v.amount} error={msg("amount", t.form.errAmount)} onChange={(e) => setV({ ...v, amount: e.target.value })} />
        <Field label={t.uepik.counterparty} value={v.counterparty} onChange={(e) => setV({ ...v, counterparty: e.target.value })} />
        {dir === "revenue" ? (
          <div className="at-field"><label htmlFor="ur">{t.uepik.revenueKind}</label>
            <select id="ur" value={v.revenue} onChange={(e) => setV({ ...v, revenue: e.target.value as UepikRevenue })}>
              {(Object.keys(t.uepik.revenues) as UepikRevenue[]).map((k) => <option key={k} value={k}>{t.uepik.revenues[k]}</option>)}</select></div>
        ) : (
          <div className="at-field"><label htmlFor="uc">{t.uepik.costKind}</label>
            <select id="uc" value={v.cost} onChange={(e) => setV({ ...v, cost: e.target.value as UepikCost })}>
              {(Object.keys(t.uepik.costs) as UepikCost[]).map((k) => <option key={k} value={k}>{t.uepik.costs[k]}</option>)}</select></div>
        )}
        <Field label={t.uepik.description} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        <Field label={t.uepik.address} value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} />
        <div className="actions"><Button variant="accent" type="submit">{t.uepik.save}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
  );
}

export function UepikEntriesPage() {
  const { docs } = useStore();
  const [adding, setAdding] = useState(false);
  const list = docs.filter((d) => d.uepik);
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.uepik.add}</Button>;
  return (
    <>
      <PageHead title={t.uepik.title} lead={t.uepik.lead} actions={list.length ? add : undefined} />
      {list.length === 0 ? <EmptyState title={t.uepik.emptyTitle} text={t.uepik.emptyText} action={add} /> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.uepik.title}>
          <table className="at-table stack"><caption className="sr-only">{t.uepik.title}</caption>
            <thead><tr><th>{t.uepik.doc}</th><th>{t.uepik.dateCol}</th><th>{t.uepik.who}</th><th>{t.uepik.what}</th><th className="num">{t.uepik.amount}</th><th /></tr></thead>
            <tbody>{[...list].reverse().map((d) => (
              <tr key={d.id}>
                <th scope="row" data-label={t.uepik.doc} className="mono">{d.number}</th>
                <td data-label={t.uepik.dateCol} className="mono">{formatDate(d.date)}</td>
                <td data-label={t.uepik.who}>{d.counterparty}</td>
                <td data-label={t.uepik.what}>{d.description}</td>
                <td data-label={t.uepik.amount} className="num">{formatMoney(d.amount)}</td>
                <td><Badge tone={d.uepik?.revenue ? "ok" : "info"}>{d.uepik?.revenue ? t.uepik.revenue : t.uepik.cost}</Badge></td>
              </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {adding && <NewEntry onClose={() => setAdding(false)} />}
    </>
  );
}
