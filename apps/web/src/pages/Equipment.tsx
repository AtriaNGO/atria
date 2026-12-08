import { Trash2 } from "lucide-react";
import { useState } from "react";
import { equipmentTotals, nextEquipmentNumber, parseMoney, suggestEquipmentKind, type EquipmentKind } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, PageHead, FilterBar, FilterSelect } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useConfirm } from "../useConfirm";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

const today = () => new Date().toISOString().slice(0, 10);
const KINDS: EquipmentKind[] = ["W", "ST", "WNiP"];

function NewItem({ onClose }: { onClose: () => void }) {
  const { equipment, projects, addEquipment } = useStore();
  const [v, setV] = useState({ name: "", value: "", date: today(), location: "", holder: "", projectId: "", documentNumber: "" });
  const [kind, setKind] = useState<EquipmentKind | null>(null);
  const [touched, setTouched] = useState(false);
  const value = parseMoney(v.value) ?? 0;
  const suggested = suggestEquipmentKind(value);
  const k = kind ?? suggested;
  const err = { name: v.name.trim() ? null : t.equipment.errName, value: value > 0 ? null : t.equipment.errValue };
  const save = async () => {
    if (err.name || err.value) return setTouched(true);
    await addEquipment({ kind: k, number: nextEquipmentNumber(k, v.date, equipment), name: v.name.trim(), date: v.date, value, location: v.location.trim() || undefined, holder: v.holder.trim() || undefined, projectId: v.projectId || undefined, documentNumber: v.documentNumber.trim() || undefined });
    onClose();
  };
  return (
    <AppWizard title={t.equipment.add} titleId="ne" onClose={onClose} saveLabel={t.equipment.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.equipment.name, value: v.name.trim() }, { label: t.equipment.value, value: value ? formatMoney(value) : "" }, { label: t.equipment.date, value: formatDate(v.date) },
        { label: t.equipment.kind, value: t.equipment.kinds[k] }, { label: t.equipment.location, value: v.location.trim() }, { label: t.equipment.holder, value: v.holder.trim() },
        { label: t.equipment.docNumber, value: v.documentNumber.trim() }, { label: t.equipment.project, value: projects.find((p) => p.id === v.projectId)?.name ?? t.equipment.none },
      ]}
      steps={[
        { title: t.equipment.stepWhat, valid: !err.name && !err.value, content: (
          <>
            <Field required label={t.equipment.name} autoComplete="off" value={v.name} error={touched ? err.name : null} onChange={(e) => setV({ ...v, name: e.target.value })} />
            <Field required label={t.equipment.value} mono inputMode="decimal" value={v.value} error={touched ? err.value : null} onChange={(e) => setV({ ...v, value: e.target.value })} />
            <Field label={t.equipment.date} type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
            <div className="at-field"><label htmlFor="ek">{t.equipment.kind}</label>
              <span className="hint">{t.equipment.suggest(t.equipment.kinds[suggested])}</span>
              <select id="ek" value={k} onChange={(e) => setKind(e.target.value as EquipmentKind)}>{KINDS.map((x) => <option key={x} value={x}>{t.equipment.kinds[x]}</option>)}</select></div>
          </>) },
        { title: t.equipment.stepWhere, valid: true, content: (
          <>
            <Field label={t.equipment.location} autoComplete="off" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} />
            <Field label={t.equipment.holder} autoComplete="off" value={v.holder} onChange={(e) => setV({ ...v, holder: e.target.value })} />
            <Field label={t.equipment.docNumber} autoComplete="off" value={v.documentNumber} onChange={(e) => setV({ ...v, documentNumber: e.target.value })} />
            <div className="at-field"><label htmlFor="ep">{t.equipment.project}</label>
              <select id="ep" value={v.projectId} onChange={(e) => setV({ ...v, projectId: e.target.value })}><option value="">{t.equipment.none}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          </>) },
      ]} />
  );
}

export function EquipmentPage() {
  const { equipment, writeOffEquipment, removeEquipment } = useStore();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const rows = [...equipment].sort((a, b) => a.number.localeCompare(b.number, "pl", { numeric: true }));
  const totals = equipmentTotals(equipment);
  const f = useFilters();
  const shown = f.apply(rows, { text: (e) => [e.number, e.name, e.holder, e.location], date: (e) => e.date, amount: (e) => e.value, kind: (e) => e.kind });
  const sm = useShowMore(shown);
  return (
    <>
      <PageHead title={t.equipment.title} lead={t.equipment.lead} actions={<Button variant="accent" onClick={() => setOpen(true)}>{t.equipment.add}</Button>} />
      {equipment.length === 0 ? (
        <EmptyState title={t.equipment.emptyTitle} text={t.equipment.emptyText} action={<Button variant="accent" onClick={() => setOpen(true)}>{t.equipment.add}</Button>} />
      ) : (
        <>
          <div className="cards kpi">
            {KINDS.map((k) => <Card key={k}><div className="kpi-h">{t.equipment.kinds[k]} · {t.equipment.inUseLower}</div><div className="stat">{formatMoney(totals[k])}</div></Card>)}
          </div>
          <FilterBar extraActive={f.kind ? 1 : 0} search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts} count={shown.length} total={rows.length} onClear={f.clear} texts={{ ...t.filters, search: t.filters.searchEquipment }}
            extra={<FilterSelect label={t.filters.kind} value={f.kind} onChange={f.setKind} options={[{ value: "", label: t.filters.all }, ...KINDS.map((k) => ({ value: k, label: t.equipment.kinds[k] }))]} />} />
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.equipment.title} style={{ ["--table-offset" as string]: "520px" }}>
            <table className="at-table stack">
              <caption className="sr-only">{t.equipment.title}</caption>
              <thead><tr><th>{t.equipment.number}</th><th>{t.equipment.name}</th><th>{t.equipment.date}</th><th className="num">{t.equipment.value}</th><th>{t.equipment.status}</th><th><span className="sr-only">{t.equipment.remove}</span></th></tr></thead>
              <tbody>
                {sm.visible.map((e) => (
                  <tr key={e.id}>
                    <td data-label={t.equipment.number} className="num">{e.number}</td>
                    <td data-label={t.equipment.name}><span className="cell-2"><span>{e.name}</span>{e.holder && <span className="cell-sub">{e.holder}{e.location ? `, ${e.location}` : ""}</span>}</span></td>
                    <td data-label={t.equipment.date}>{formatDate(e.date)}</td>
                    <td data-label={t.equipment.value} className="num">{formatMoney(e.value)}</td>
                    <td data-label={t.equipment.status}>{e.writtenOff ? <Badge tone="warn">{t.equipment.writtenOff(formatDate(e.writtenOff))}</Badge> : <Badge tone="ok">{t.equipment.inUse}</Badge>}</td>
                    <td className="actions">
                      <Button variant="line" onClick={() => writeOffEquipment(e.id, e.writtenOff ? undefined : today())}>{e.writtenOff ? t.equipment.restore : t.equipment.writeOff}</Button>
                      <button type="button" className="iconbtn icon-del" title={t.equipment.remove} aria-label={`${t.equipment.remove}: ${e.name}`} onClick={() => confirm.ask(`${e.number} ${e.name}`, () => removeEquipment(e.id))}><Trash2 aria-hidden="true" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>{sm.more}
          </div>
        </>
      )}
      {open && <NewItem onClose={() => setOpen(false)} />}
      {confirm.dialog}
    </>
  );
}
