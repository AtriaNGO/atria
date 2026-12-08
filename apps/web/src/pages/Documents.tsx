import { FileText, ArrowDownToLine, CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DEFAULT_CHART, nextNumber, parseMoney, type Entry } from "@atria/domain";
import { Badge, Button, EmptyState, Field, NumberField, PageHead, FilterBar, FilterSelect } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useDocActions } from "../DocActions";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

type NewKind = "FZ" | "FS" | "PK" | "BO";

function KindSelect({ kind, onKind }: { kind: NewKind; onKind: (k: NewKind) => void }) {
  return (
    <div className="at-field"><label htmlFor="kind">{t.form.kind}</label>
      <select id="kind" value={kind} onChange={(e) => onKind(e.target.value as NewKind)}>
        <option value="FZ">{t.form.kinds.FZ}</option><option value="FS">{t.form.kinds.FS}</option><option value="PK">{t.form.kinds.PK}</option><option value="BO">{t.form.kinds.BO}</option>
      </select></div>
  );
}

function ManualEntry({ kind, onKind, onClose }: { kind: NewKind; onKind: (k: NewKind) => void; onClose: (saved?: boolean) => void }) {
  const { addManual, docs } = useStore();
  const [manual, setManual] = useState<string | null>(null);
  const [v, setV] = useState({ number: "", date: new Date().toISOString().slice(0, 10), description: "" });
  const [rows, setRows] = useState([{ debit: "", credit: "", amount: "" }]);
  const [touched, setTouched] = useState(false);
  const parsed = rows.map((r) => ({ ...r, value: parseMoney(r.amount) }));
  const rowOk = (r: (typeof parsed)[number]) => r.debit && r.credit && r.debit !== r.credit && r.value && r.value > 0;
  const autoNo = nextNumber("monthly", kind === "BO" ? "BO" : "PK", v.date, docs);
  const numberValue = (manual ?? autoNo).trim();
  const errors = { number: numberValue ? null : t.form.errRequired, description: v.description.trim() ? null : t.form.errRequired };
  const valid = !errors.number && !errors.description && parsed.every(rowOk);
  const setRow = (i: number, patch: Partial<(typeof rows)[number]>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  async function submit() {
    if (!valid) { setTouched(true); return; }
    const entries: Entry[] = parsed.map((r) => ({ debit: r.debit, credit: r.credit, amount: r.value! }));
    await addManual({ number: numberValue, date: v.date, description: v.description.trim(), entries, kind: kind === "BO" ? "BO" : "PK" });
    onClose(true);
  }
  const accounts = (id: string, label: string, value: string, on: (x: string) => void) => (
    <div className="at-field"><label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => on(e.target.value)}>
        <option value="">{t.form.chooseAccount}</option>
        {DEFAULT_CHART.map((a) => <option key={a.number} value={a.number}>{a.number} {a.name}</option>)}
      </select></div>
  );
  const rowLine = (r: (typeof parsed)[number]) => `Wn ${r.debit || "?"} / Ma ${r.credit || "?"}: ${r.value ? formatMoney(r.value) : "?"}`;
  return (
    <AppWizard title={t.form.titlePk} titleId="nf" onClose={() => onClose()} saveLabel={t.form.savePk} onSave={() => submit()} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.form.kind, value: t.form.kinds[kind] }, { label: t.form.numberPk, value: numberValue }, { label: t.form.date, value: formatDate(v.date) },
        { label: t.form.descriptionPk, value: v.description.trim() }, ...parsed.map((r, i) => ({ label: t.form.entryN(i + 1), value: rowLine(r) })),
      ]}
      steps={[
        { title: t.form.stepBasics, valid: !errors.number && !errors.description, content: (
          <>
            <KindSelect kind={kind} onKind={onKind} />
            <NumberField label={t.form.numberPk} auto={autoNo} value={manual} onChange={setManual} error={touched ? errors.number : null} texts={t.numbers} />
            <Field label={t.form.date} type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
            <Field required label={t.form.descriptionPk} error={touched ? errors.description : null} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
          </>) },
        { title: t.form.stepEntries, valid: parsed.every(rowOk), content: (
          <>
            {rows.map((r, i) => (
              <fieldset key={i} className="at-group">
                <legend>{t.form.entryN(i + 1)}</legend>
                {accounts(`d${i}`, t.form.debitAccount, r.debit, (x) => setRow(i, { debit: x }))}
                {accounts(`c${i}`, t.form.creditAccount, r.credit, (x) => setRow(i, { credit: x }))}
                <Field required label={t.form.amount} mono inputMode="decimal" value={r.amount} onChange={(e) => setRow(i, { amount: e.target.value })}
                  error={touched && !rowOk(parsed[i]!) ? t.form.errEntry : null} />
                {rows.length > 1 && <Button variant="line" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t.form.removeEntry}</Button>}
              </fieldset>
            ))}
            <Button variant="line" onClick={() => setRows([...rows, { debit: "", credit: "", amount: "" }])}>{t.form.addEntry}</Button>
          </>) },
      ]} />
  );
}

function NewInvoice({ kind, onKind, onClose }: { kind: "FZ" | "FS"; onKind: (k: NewKind) => void; onClose: (saved?: boolean) => void }) {
  const { addInvoice, projects, docs } = useStore();
  const [manualNo, setManualNo] = useState<string | null>(null);
  const [pid, setPid] = useState("");
  const [lid, setLid] = useState("");
  const [v, setV] = useState({ counterparty: "", number: "", date: new Date().toISOString().slice(0, 10), amount: "", dueDate: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const amount = parseMoney(v.amount);
  const autoFs = nextNumber("monthly", "FS", v.date, docs);
  const errors = {
    counterparty: v.counterparty.trim() ? null : t.form.errRequired,
    number: (kind === "FS" ? (manualNo ?? autoFs) : v.number).trim() ? null : t.form.errRequired,
    amount: amount && amount > 0 ? null : t.form.errAmount,
  };
  const valid = !errors.counterparty && !errors.number && !errors.amount;
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : null);
  const bind = (k: keyof typeof v) => ({
    value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }), onBlur: () => setTouched({ ...touched, [k]: true }),
  });
  async function submit() {
    if (!valid) { setTouched({ counterparty: true, number: true, amount: true }); return; }
    await addInvoice({ kind, counterparty: v.counterparty.trim(), number: (kind === "FS" ? (manualNo ?? autoFs) : v.number).trim(), date: v.date, amount: amount!, dueDate: v.dueDate || undefined, projectId: pid, lineId: lid });
    onClose(true);
  }
  const project = projects.find((p) => p.id === pid);
  const lineName = project?.lines.find((l) => l.id === lid)?.name;
  const numberOut = (kind === "FS" ? (manualNo ?? autoFs) : v.number).trim();
  const steps = [
    { title: t.form.stepParties, valid: !errors.counterparty && !errors.number, content: (
      <>
        <KindSelect kind={kind} onKind={onKind} />
        <Field required label={t.form.counterparty} error={show("counterparty")} autoComplete="organization" {...bind("counterparty")} />
        {kind === "FS"
          ? <NumberField label={t.form.number} auto={autoFs} value={manualNo} onChange={setManualNo} error={show("number")} texts={t.numbers} />
          : <Field required label={t.form.numberVendor} hint={t.form.numberVendorHint} error={show("number")} {...bind("number")} />}
      </>) },
    { title: t.form.stepAmount, valid: !errors.amount, content: (
      <>
        <Field label={t.form.date} type="date" {...bind("date")} />
        <Field required label={t.form.amount} hint={t.form.amountHint} error={show("amount")} mono inputMode="decimal" {...bind("amount")} />
        {kind === "FZ" && <Field label={t.form.dueDate} hint={t.form.dueDateHint} type="date" {...bind("dueDate")} />}
      </>) },
    ...(projects.length > 0 ? [{ title: t.form.stepProject, valid: true, content: (
      <>
        <div className="at-field"><label htmlFor="pr">{t.form.project}</label>
          <select id="pr" value={pid} onChange={(e) => { setPid(e.target.value); setLid(""); }}><option value="">{t.form.none}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        {pid && <div className="at-field"><label htmlFor="ln">{t.form.line}</label>
          <select id="ln" value={lid} onChange={(e) => setLid(e.target.value)}><option value="">{t.form.none}</option>{project?.lines.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div>}
      </>) }] : []),
  ];
  return (
    <AppWizard title={kind === "FS" ? t.form.titleFs : t.form.title} titleId="nf" onClose={() => onClose()} saveLabel={kind === "FS" ? t.form.saveFs : t.form.save} onSave={() => submit()}
      onInvalid={() => setTouched({ counterparty: true, number: true, amount: true })} steps={steps}
      summary={[
        { label: t.form.kind, value: t.form.kinds[kind] }, { label: t.form.counterparty, value: v.counterparty.trim() }, { label: t.form.number, value: numberOut },
        { label: t.form.date, value: formatDate(v.date) }, { label: t.form.amount, value: amount ? formatMoney(amount) : "" },
        ...(kind === "FZ" ? [{ label: t.form.dueDate, value: v.dueDate ? formatDate(v.dueDate) : "" }] : []),
        ...(projects.length > 0 ? [{ label: t.form.project, value: project?.name ?? t.form.none }, ...(pid ? [{ label: t.form.line, value: lineName ?? t.form.none }] : [])] : []),
      ]} />
  );
}

export function DocumentsPage() {
  const { docs, projects, loading, pay, unpay } = useStore();
  const f = useFilters();
  const acts = useDocActions();
  const [status, setStatus] = useState("");
  const [proj, setProj] = useState("");
  const [adding, setAdding] = useState<NewKind | null>(null);
  const [params, setParams] = useSearchParams();
  const filter = params.get("filtr");
  const todayIso = new Date().toISOString().slice(0, 10);
  const base = [...docs].sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number, "pl", { numeric: true }))
    .filter((d) => !filter || (!d.paid && d.kind !== "FS" && (filter !== "po-terminie" || (!!d.dueDate && d.dueDate < todayIso))));
  const isOpen = (d: (typeof docs)[number]) => !d.paid && (d.kind === "FZ" || d.kind === "FS" || d.kind === "UZ" || !!d.delegation);
  const shown = f.apply(base, { text: (d) => [d.number, d.counterparty, d.description], date: (d) => d.date, amount: (d) => d.amount, kind: (d) => d.kind })
    .filter((d) => !status || (status === "paid" ? !isOpen(d) : status === "open" ? isOpen(d) : isOpen(d) && !!d.dueDate && d.dueDate < todayIso))
    .filter((d) => !proj || d.projectId === proj);
  const sm = useShowMore(shown);
  const [toast, setToast] = useState("");
  const [undo, setUndo] = useState<(() => Promise<void>) | null>(null);
  useEffect(() => { if (toast) { const id = setTimeout(() => { setToast(""); setUndo(null); }, 20000); return () => clearTimeout(id); } }, [toast]);
  const add = <Button variant="accent" onClick={() => setAdding("FZ")}>{t.documents.add}</Button>;
  return (
    <>
      <PageHead title={t.documents.title} lead={t.documents.lead} actions={docs.length ? add : undefined} />
      {filter && <p role="status">{t.documents.filtered(shown.length)} <Button variant="line" onClick={() => setParams({})}>{t.documents.clearFilter}</Button></p>}
      {loading ? <p role="status">{t.common.loading}</p> : docs.length === 0 ? (
        <EmptyState title={t.documents.emptyTitle} text={t.documents.emptyText} action={add} />
      ) : (
        <>
        <FilterBar search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} amountMin={f.min} amountMax={f.max} onAmounts={f.setAmounts}
          extraActive={[f.kind, status, proj].filter(Boolean).length} count={shown.length} total={base.length} onClear={() => { f.clear(); setStatus(""); setProj(""); }} texts={t.filters}
          extra={<>
            <FilterSelect label={t.filters.kind} value={f.kind} onChange={f.setKind} options={[{ value: "", label: t.filters.all }, ...Object.entries(t.filters.docKinds).map(([value, label]) => ({ value, label }))]} />
            <FilterSelect label={t.filters.status} value={status} onChange={setStatus} options={[{ value: "", label: t.filters.all }, ...Object.entries(t.filters.statuses).map(([value, label]) => ({ value, label }))]} />
            {projects.length > 0 && <FilterSelect label={t.filters.project} value={proj} onChange={setProj} options={[{ value: "", label: t.filters.all }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />}
          </>} />
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.documents.title} style={{ ["--table-offset" as string]: "400px" }}>
          <table className="at-table stack doc-table"><caption className="sr-only">{t.documents.title}</caption>
            <colgroup><col className="c-num" /><col className="c-date" /><col className="c-who" /><col /><col className="c-amt" /><col className="c-stat" /><col className="c-act" /></colgroup>
            <thead><tr><th>{t.documents.cols.number}</th><th>{t.documents.cols.date}</th><th>{t.documents.cols.counterparty}</th><th>{t.documents.cols.what}</th><th className="num">{t.documents.cols.amount}</th><th>{t.documents.cols.status}</th><th><span className="sr-only">{t.docCard.title}</span></th></tr></thead>
            <tbody>
              {sm.visible.map((d) => {
                const open = !d.paid && (d.kind === "FZ" || d.kind === "FS" || d.kind === "UZ" || !!d.delegation);
                const late = open && d.kind !== "FS" && !!d.dueDate && d.dueDate < todayIso;
                return (
                <tr key={d.id}>
                  <th scope="row" data-label={t.documents.cols.number} className="mono">{d.number}</th>
                  <td data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</td>
                  <td data-label={t.documents.cols.counterparty} className="cell-clip" title={d.counterparty}>{d.counterparty}</td>
                  <td data-label={t.documents.cols.what} className="cell-clip cell-desc" title={d.description}>{d.description || "–"}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(d.amount)}</td>
                  <td data-label={t.documents.cols.status}>
                    {!d.delegation && (d.kind === "PK" || d.kind === "BO" || d.kind === "WB" || d.kind === "RK") ? <Badge tone="info">{t.documents.manual}</Badge>
                      : !open ? <Badge tone="ok">{d.kind === "FS" ? t.documents.received : t.documents.paid}</Badge>
                      : <span className="cell-2"><Badge tone={late ? "bad" : "warn"}>{d.kind === "FS" ? t.documents.toReceive : late ? t.documents.overdueShort : t.documents.unpaid}</Badge>{d.dueDate && <span className="cell-sub mono">{t.documents.due} {formatDate(d.dueDate)}</span>}</span>}
                  </td>
                  <td data-label={t.docCard.title} className="actions doc-acts">
                    <span className="pay-slot">{open && (d.kind === "FZ" || d.kind === "FS") && (
                      <button type="button" className="iconbtn icon-pay" title={d.kind === "FS" ? t.documents.receive : t.documents.pay} aria-label={`${d.kind === "FS" ? t.documents.receive : t.documents.pay} ${d.number}`}
                        onClick={async () => { await pay(d.id); setUndo(() => async () => { await unpay(d.id); }); setToast(d.kind === "FS" ? t.toast.received : t.toast.paid); }}>{d.kind === "FS" ? <ArrowDownToLine aria-hidden /> : <CircleCheck aria-hidden />}</button>
                    )}</span>
                    <Link className="iconbtn icon-act" to={`/dokumenty/${d.id}/opis`} title={t.docCard.title} aria-label={`${t.docCard.title} ${d.number}`}><FileText aria-hidden /></Link>{acts.buttons(d)}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>{sm.more}
        </div>
        </>
      )}
      {acts.dialogs}
      {adding && adding !== "PK" && adding !== "BO" && <NewInvoice kind={adding} onKind={setAdding} onClose={(saved) => { setAdding(null); if (saved) setToast(t.toast.added); }} />}
      {(adding === "PK" || adding === "BO") && <ManualEntry kind={adding} onKind={setAdding} onClose={(saved) => { setAdding(null); if (saved) setToast(t.toast.addedPk); }} />}
      <div className={toast ? "toast" : "toast sr-only"} role="status">{toast}{undo && <> <Button variant="line" onClick={async () => { await undo(); setUndo(null); setToast(""); }}>{t.toast.undo}</Button></>}</div>
    </>
  );
}
