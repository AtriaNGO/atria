import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { calcDelegation, hoursBetween, parseMoney, type Person, type Vehicle } from "@atria/domain";
import { Button, EmptyState, Field, PageHead, FilterBar, FilterSelect } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useFilters } from "../useFilters";

const now = () => new Date().toISOString().slice(0, 16);
const isDelegation = (d: { number: string; kind: string }) => d.kind === "PK" && d.number.startsWith("DL/");

function NewDelegation({ people, onClose }: { people: Person[]; onClose: () => void }) {
  const { addDelegation, docs, org } = useStore();
  const year = org?.fiscalYear ?? new Date().getFullYear();
  const next = Math.max(0, ...docs.filter(isDelegation).map((d) => Number(d.number.split("/")[2]) || 0)) + 1;
  const [v, setV] = useState({ personId: people[0]?.id ?? "", purpose: "", start: now(), end: now(), vehicle: "" as "" | Vehicle, km: "", b: "0", l: "0", d: "0", tickets: "", lodging: "", other: "" });
  const [touched, setTouched] = useState(false);
  const hours = hoursBetween(v.start, v.end);
  const km = Number(v.km.replace(",", ".")) || 0;
  const c = calcDelegation({
    hours, vehicle: v.vehicle || undefined, km, meals: { breakfast: Number(v.b) || 0, lunch: Number(v.l) || 0, dinner: Number(v.d) || 0 },
    tickets: parseMoney(v.tickets) ?? 0, lodging: parseMoney(v.lodging) ?? 0, other: parseMoney(v.other) ?? 0,
  });
  const err = {
    purpose: v.purpose.trim() ? null : t.delegations.errPurpose,
    end: v.end > v.start ? null : t.delegations.errTime,
    km: v.vehicle && km <= 0 ? t.delegations.errKm : null,
  };
  const person = people.find((p) => p.id === v.personId);
  const num = (k: "b" | "l" | "d", label: string) => <Field label={label} mono inputMode="numeric" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />;
  const money = (k: "tickets" | "lodging" | "other", label: string) => <Field label={label} mono inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />;
  const save = async () => {
    if (!person || err.purpose || err.end || err.km) return setTouched(true);
    await addDelegation({ person, number: `DL/${year}/${next}`, date: v.end.slice(0, 10), description: v.purpose.trim(), total: c.total });
    onClose();
  };
  return (
    <AppWizard title={t.delegations.add} titleId="nd" onClose={onClose} saveLabel={t.delegations.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.delegations.person, value: person ? `${person.firstName} ${person.lastName}` : "" }, { label: t.delegations.purpose, value: v.purpose.trim() },
        { label: t.delegations.hours, value: `${hours.toFixed(1).replace(".", ",")} h` },
        { label: t.delegations.vehicle, value: v.vehicle ? `${t.delegations.vehicles[v.vehicle]}, ${v.km || 0} km` : t.delegations.noVehicle },
        { label: t.delegations.allowance, value: formatMoney(c.allowance) }, { label: t.delegations.mileage, value: formatMoney(c.mileage) }, { label: t.delegations.total, value: formatMoney(c.total) },
      ]}
      steps={[
        { title: t.delegations.stepWho, valid: !!person && !err.purpose && !err.end, content: (
          <>
            <div className="at-field"><label htmlFor="dp">{t.delegations.person}</label>
              <select id="dp" value={v.personId} onChange={(e) => setV({ ...v, personId: e.target.value })}>{people.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
            <Field required label={t.delegations.purpose} value={v.purpose} error={touched ? err.purpose : null} onChange={(e) => setV({ ...v, purpose: e.target.value })} />
            <Field label={t.delegations.start} type="datetime-local" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} />
            <Field label={t.delegations.end} type="datetime-local" value={v.end} error={touched || v.end <= v.start ? err.end : null} onChange={(e) => setV({ ...v, end: e.target.value })} />
          </>) },
        { title: t.delegations.stepTravel, valid: !err.km, content: (
          <>
            <div className="at-field"><label htmlFor="dv">{t.delegations.vehicle}</label>
              <select id="dv" value={v.vehicle} onChange={(e) => setV({ ...v, vehicle: e.target.value as "" | Vehicle })}>
                <option value="">{t.delegations.noVehicle}</option>{(Object.keys(t.delegations.vehicles) as Vehicle[]).map((k) => <option key={k} value={k}>{t.delegations.vehicles[k]}</option>)}</select></div>
            {v.vehicle && <Field label={t.delegations.km} mono inputMode="decimal" value={v.km} error={touched ? err.km : null} onChange={(e) => setV({ ...v, km: e.target.value })} />}
          </>) },
        { title: t.delegations.stepMeals, valid: true, content: <>{num("b", t.delegations.breakfast)}{num("l", t.delegations.lunch)}{num("d", t.delegations.dinner)}</> },
        { title: t.delegations.stepCosts, valid: true, content: (
          <>
            {money("tickets", t.delegations.tickets)}{money("lodging", t.delegations.lodging)}{money("other", t.delegations.other)}
            <p className="muted">{t.delegations.ratesNote}</p>
          </>) },
      ]} />
  );
}

export function DelegationsPage() {
  const { people, docs, removeDocument, restoreDocument, pushUndo } = useStore();
  const f = useFilters();
  const [adding, setAdding] = useState(false);
  const list = docs.filter(isDelegation).sort((a, b) => b.date.localeCompare(a.date));
  const shown = f.apply(list, { text: (d) => [d.number, d.counterparty, d.description], date: (d) => d.date, amount: (d) => d.amount, kind: (d) => d.counterparty });
  const add = people.length ? <Button variant="accent" onClick={() => setAdding(true)}>{t.delegations.add}</Button> : <p>{t.delegations.needPerson} <Link to="/kadry">{t.nav.people}</Link></p>;
  return (
    <>
      <PageHead title={t.delegations.title} lead={t.delegations.lead} actions={list.length && people.length ? add : undefined} />
      {list.length === 0 ? <EmptyState title={t.delegations.emptyTitle} text={t.delegations.emptyText} action={add} /> : (
        <>
        <FilterBar search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts} count={shown.length} total={list.length} onClear={f.clear} texts={t.filters} extra={<FilterSelect label={t.filters.person} value={f.kind} onChange={f.setKind} options={[{ value: "", label: t.filters.all }, ...[...new Set(list.map((d) => d.counterparty))].map((v) => ({ value: v, label: v }))]} />} />
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.delegations.title} style={{ ["--table-offset" as string]: "380px" }}>
          <table className="at-table stack"><caption className="sr-only">{t.delegations.title}</caption>
            <thead><tr><th>{t.delegations.cols.number}</th><th>{t.delegations.cols.date}</th><th>{t.delegations.cols.person}</th><th>{t.delegations.cols.purpose}</th><th className="num">{t.delegations.cols.total}</th><th><span className="sr-only">{t.delegations.cols.actions}</span></th></tr></thead>
            <tbody>{shown.map((d) => (
              <tr key={d.id}>
                <th scope="row" data-label={t.delegations.cols.number} className="mono">{d.number}</th>
                <td data-label={t.delegations.cols.date} className="mono">{formatDate(d.date)}</td>
                <td data-label={t.delegations.cols.person}>{d.counterparty}</td>
                <td data-label={t.delegations.cols.purpose}>{d.description}</td>
                <td data-label={t.delegations.cols.total} className="num">{formatMoney(d.amount)}</td>
                <td><button type="button" className="iconbtn icon-del" title={t.delegations.remove} aria-label={`${t.delegations.remove}: ${d.number}`} onClick={async () => { const gone = await removeDocument(d.id); if (gone) pushUndo(t.toast.removedItem(gone.number), async () => { await restoreDocument(gone); }); }}><Trash2 aria-hidden="true" /></button></td>
              </tr>))}
            </tbody>
          </table>
        </div>
        </>
      )}
      {adding && <NewDelegation people={people} onClose={() => setAdding(false)} />}
    </>
  );
}
