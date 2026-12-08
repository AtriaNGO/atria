import { useState } from "react";
import { nextNumber, parseMoney, validateUepikEntry, type UepikCost, type UepikRevenue } from "@atria/domain";
import { Badge, Button, EmptyState, Field, NumberField, PageHead, FilterBar, FilterSelect } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useDocActions } from "../DocActions";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

const today = () => new Date().toISOString().slice(0, 10);

function NewEntry({ onClose }: { onClose: () => void }) {
  const { addUepikEntry, org, docs } = useStore();
  const [manual, setManual] = useState<string | null>(null);
  const [dir, setDir] = useState<"revenue" | "cost">("cost");
  const [v, setV] = useState({ date: today(), counterparty: "", address: "", description: "", amount: "", revenue: "nonpaid" as UepikRevenue, donation: false, cost: "deductible" as UepikCost });
  const [touched, setTouched] = useState(false);
  const amount = parseMoney(v.amount) ?? 0;
  const autoNo = nextNumber("monthly", dir === "revenue" ? "FS" : "FZ", v.date, docs);
  const number = (manual ?? autoNo).trim();
  const errs = validateUepikEntry({ date: v.date, number, amount, revenue: dir === "revenue" ? v.revenue : undefined, cost: dir === "cost" ? v.cost : undefined }, org?.fiscalYear ?? 0);
  const msg = (k: string, text: string) => (touched && errs.includes(k as never) ? text : null);
  const save = async () => {
    if (errs.length) return setTouched(true);
    await addUepikEntry({
      number, date: v.date, counterparty: v.counterparty.trim(), description: v.description.trim(), amount,
      uepik: dir === "revenue" ? { revenue: v.revenue, address: v.address.trim(), ...(v.donation ? { donation: true } : {}) } : { cost: v.cost, address: v.address.trim() },
    });
    onClose();
  };
  return (
    <AppWizard title={t.uepik.newTitle} titleId="ue" onClose={onClose} saveLabel={t.uepik.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.uepik.direction, value: dir === "revenue" ? t.uepik.revenue : t.uepik.cost }, { label: t.uepik.number, value: number }, { label: t.uepik.date, value: formatDate(v.date) },
        { label: t.uepik.amount, value: amount ? formatMoney(amount) : "" }, { label: t.uepik.counterparty, value: v.counterparty.trim() },
        { label: dir === "revenue" ? t.uepik.revenueKind : t.uepik.costKind, value: dir === "revenue" ? t.uepik.revenues[v.revenue] : t.uepik.costs[v.cost] },
        { label: t.uepik.description, value: v.description.trim() }, { label: t.uepik.address, value: v.address.trim() },
      ]}
      steps={[
        { title: t.uepik.stepWhat, valid: !errs.includes("number" as never) && !errs.includes("date" as never), content: (
          <>
            <div className="at-field"><label htmlFor="ud">{t.uepik.direction}</label>
              <select id="ud" value={dir} onChange={(e) => { setDir(e.target.value as "revenue" | "cost"); setManual(null); }}><option value="cost">{t.uepik.cost}</option><option value="revenue">{t.uepik.revenue}</option></select></div>
            <Field label={t.uepik.date} type="date" value={v.date} error={msg("date", t.uepik.errDate)} onChange={(e) => { setV({ ...v, date: e.target.value }); setManual(null); }} />
            <NumberField label={t.uepik.number} auto={autoNo} value={manual} onChange={setManual} error={msg("number", t.form.errRequired)} texts={t.numbers} />
          </>) },
        { title: t.uepik.stepAmount, valid: !errs.includes("amount" as never), content: (
          <>
            <Field label={t.uepik.amount} mono inputMode="decimal" value={v.amount} error={msg("amount", t.form.errAmount)} onChange={(e) => setV({ ...v, amount: e.target.value })} />
            <Field label={t.uepik.counterparty} value={v.counterparty} onChange={(e) => setV({ ...v, counterparty: e.target.value })} />
            {dir === "revenue" ? (
              <div className="at-field"><label htmlFor="ur">{t.uepik.revenueKind}</label>
                <select id="ur" value={v.revenue} onChange={(e) => setV({ ...v, revenue: e.target.value as UepikRevenue })}>
                  {(Object.keys(t.uepik.revenues) as UepikRevenue[]).map((k) => <option key={k} value={k}>{t.uepik.revenues[k]}</option>)}</select>
                <label className="at-check"><input type="checkbox" checked={v.donation} onChange={(e) => setV({ ...v, donation: e.target.checked })} /> {t.uepik.isDonation}</label></div>
            ) : (
              <div className="at-field"><label htmlFor="uc">{t.uepik.costKind}</label>
                <select id="uc" value={v.cost} onChange={(e) => setV({ ...v, cost: e.target.value as UepikCost })}>
                  {(Object.keys(t.uepik.costs) as UepikCost[]).map((k) => <option key={k} value={k}>{t.uepik.costs[k]}</option>)}</select></div>
            )}
          </>) },
        { title: t.uepik.stepDetails, valid: true, content: (
          <>
            <Field label={t.uepik.description} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
            <Field label={t.uepik.address} value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} />
          </>) },
      ]} />
  );
}

export function UepikEntriesPage() {
  const { docs } = useStore();
  const [adding, setAdding] = useState(false);
  const f = useFilters();
  const acts = useDocActions();
  const list = docs.filter((d) => d.uepik).sort((a, b) => b.date.localeCompare(a.date));
  const shown = f.apply(list, { text: (d) => [d.number, d.counterparty, d.description], date: (d) => d.date, amount: (d) => d.amount, kind: (d) => (d.uepik?.revenue ? `r:${d.uepik.revenue}` : `c:${d.uepik?.cost ?? ""}`) });
  const sm = useShowMore(shown);
  const kindOpts = [{ value: "", label: t.filters.all }, { value: "r:", label: t.uepik.revenue }, ...Object.entries(t.uepik.revenues).map(([k, v]) => ({ value: `r:${k}`, label: `— ${v}` })), { value: "c:", label: t.uepik.cost }, ...Object.entries(t.uepik.costs).map(([k, v]) => ({ value: `c:${k}`, label: `— ${v}` }))];
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.uepik.add}</Button>;
  return (
    <>
      <PageHead title={t.uepik.title} lead={t.uepik.lead} actions={list.length ? add : undefined} />
      {list.length === 0 ? <EmptyState title={t.uepik.emptyTitle} text={t.uepik.emptyText} action={add} /> : (
        <>
        <FilterBar extraActive={f.kind ? 1 : 0} search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts} count={shown.length} total={list.length} onClear={f.clear} texts={t.filters} extra={<FilterSelect label={t.filters.kind} value={f.kind} onChange={f.setKind} options={kindOpts} />} />
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.uepik.title} style={{ ["--table-offset" as string]: "380px" }}>
          <table className="at-table stack"><caption className="sr-only">{t.uepik.title}</caption>
            <thead><tr><th>{t.uepik.doc}</th><th>{t.uepik.dateCol}</th><th>{t.uepik.who}</th><th>{t.uepik.what}</th><th className="num">{t.uepik.amount}</th><th /><th><span className="sr-only">{t.edit.title}</span></th></tr></thead>
            <tbody>{sm.visible.map((d) => (
              <tr key={d.id}>
                <th scope="row" data-label={t.uepik.doc} className="mono">{d.number}</th>
                <td data-label={t.uepik.dateCol} className="mono">{formatDate(d.date)}</td>
                <td data-label={t.uepik.who}>{d.counterparty}</td>
                <td data-label={t.uepik.what}>{d.description}</td>
                <td data-label={t.uepik.amount} className="num">{formatMoney(d.amount)}</td>
                <td><Badge tone={d.uepik?.revenue ? "ok" : "info"}>{d.uepik?.revenue ? t.uepik.revenue : t.uepik.cost}</Badge></td>
                <td className="actions">{acts.buttons(d)}</td>
              </tr>))}
            </tbody>
          </table>{sm.more}
        </div>
        </>
      )}
      {acts.dialogs}
      {adding && <NewEntry onClose={() => setAdding(false)} />}
    </>
  );
}
