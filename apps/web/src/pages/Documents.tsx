import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DEFAULT_CHART, parseMoney, type Entry } from "@atria/domain";
import { Badge, Button, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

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
  const { addManual } = useStore();
  const [v, setV] = useState({ number: "", date: new Date().toISOString().slice(0, 10), description: "" });
  const [rows, setRows] = useState([{ debit: "", credit: "", amount: "" }]);
  const [touched, setTouched] = useState(false);
  const parsed = rows.map((r) => ({ ...r, value: parseMoney(r.amount) }));
  const rowOk = (r: (typeof parsed)[number]) => r.debit && r.credit && r.debit !== r.credit && r.value && r.value > 0;
  const errors = { number: v.number.trim() ? null : t.form.errRequired, description: v.description.trim() ? null : t.form.errRequired };
  const valid = !errors.number && !errors.description && parsed.every(rowOk);
  const setRow = (i: number, patch: Partial<(typeof rows)[number]>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) { setTouched(true); return; }
    const entries: Entry[] = parsed.map((r) => ({ debit: r.debit, credit: r.credit, amount: r.value! }));
    await addManual({ number: v.number.trim(), date: v.date, description: v.description.trim(), entries, kind: kind === "BO" ? "BO" : "PK" });
    onClose(true);
  }
  const accounts = (id: string, label: string, value: string, on: (x: string) => void) => (
    <div className="at-field"><label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => on(e.target.value)}>
        <option value="">{t.form.chooseAccount}</option>
        {DEFAULT_CHART.map((a) => <option key={a.number} value={a.number}>{a.number} {a.name}</option>)}
      </select></div>
  );
  return (
    <Sheet title={t.form.titlePk} titleId="nf" onClose={() => onClose()}>
      <form onSubmit={submit} noValidate>
        <KindSelect kind={kind} onKind={onKind} />
        <Field required label={t.form.numberPk} error={errors.number} value={v.number} onChange={(e) => setV({ ...v, number: e.target.value })} />
        <Field label={t.form.date} type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
        <Field required label={t.form.descriptionPk} error={errors.description} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        {rows.map((r, i) => (
          <fieldset key={i} className="at-group">
            <legend>{t.form.entryN(i + 1)}</legend>
            {accounts(`d${i}`, t.form.debitAccount, r.debit, (x) => setRow(i, { debit: x }))}
            {accounts(`c${i}`, t.form.creditAccount, r.credit, (x) => setRow(i, { credit: x }))}
            <Field required label={t.form.amount} mono inputMode="decimal" value={r.amount} onChange={(e) => setRow(i, { amount: e.target.value })}
              error={touched && !rowOk(parsed[i]) ? t.form.errEntry : null} />
            {rows.length > 1 && <Button variant="line" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t.form.removeEntry}</Button>}
          </fieldset>
        ))}
        <Button variant="line" onClick={() => setRows([...rows, { debit: "", credit: "", amount: "" }])}>{t.form.addEntry}</Button>
        <div className="actions">
          <Button variant="accent" type="submit">{t.form.savePk}</Button>
          <Button variant="line" onClick={() => onClose()}>{t.form.cancel}</Button>
        </div>
      </form>
    </Sheet>
  );
}

function NewInvoice({ kind, onKind, onClose }: { kind: "FZ" | "FS"; onKind: (k: NewKind) => void; onClose: (saved?: boolean) => void }) {
  const { addInvoice, projects } = useStore();
  const [more, setMore] = useState(false);
  const [pid, setPid] = useState("");
  const [lid, setLid] = useState("");
  const [v, setV] = useState({ counterparty: "", number: "", date: new Date().toISOString().slice(0, 10), amount: "", dueDate: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const first = useRef<HTMLDivElement>(null);
  const amount = parseMoney(v.amount);
  const errors = {
    counterparty: v.counterparty.trim() ? null : t.form.errRequired,
    number: v.number.trim() ? null : t.form.errRequired,
    amount: amount && amount > 0 ? null : t.form.errAmount,
  };
  const valid = !errors.counterparty && !errors.number && !errors.amount;
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : null);
  const bind = (k: keyof typeof v) => ({
    value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }), onBlur: () => setTouched({ ...touched, [k]: true }),
  });
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) { setTouched({ counterparty: true, number: true, amount: true }); return; }
    await addInvoice({ kind, counterparty: v.counterparty.trim(), number: v.number.trim(), date: v.date, amount: amount!, dueDate: v.dueDate || undefined, projectId: pid, lineId: lid });
    onClose(true);
  }
  return (
    <Sheet title={kind === "FS" ? t.form.titleFs : t.form.title} titleId="nf" onClose={() => onClose()}>
      <form onSubmit={submit} noValidate>
        <KindSelect kind={kind} onKind={onKind} />
        <div ref={first}><Field required label={t.form.counterparty} error={show("counterparty")} autoComplete="organization" {...bind("counterparty")} /></div>
        <Field required label={t.form.number} error={show("number")} {...bind("number")} />
        <Field label={t.form.date} type="date" {...bind("date")} />
        <Field required label={t.form.amount} hint={t.form.amountHint} error={show("amount")} mono inputMode="decimal" {...bind("amount")} />
        {kind === "FZ" && <Field label={t.form.dueDate} hint={t.form.dueDateHint} type="date" {...bind("dueDate")} />}
        {projects.length > 0 && (
          <>
            <Button variant="line" aria-expanded={more} onClick={() => setMore(!more)}>{t.form.more}</Button>
            {more && (
              <div style={{ marginTop: 16 }}>
                <div className="at-field"><label htmlFor="pr">{t.form.project}</label>
                  <select id="pr" value={pid} onChange={(e) => { setPid(e.target.value); setLid(""); }}><option value="">{t.form.none}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
                {pid && <div className="at-field"><label htmlFor="ln">{t.form.line}</label>
                  <select id="ln" value={lid} onChange={(e) => setLid(e.target.value)}><option value="">{t.form.none}</option>{projects.find((p) => p.id === pid)?.lines.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div>}
              </div>
            )}
          </>
        )}
        <div className="actions">
          <Button variant="accent" type="submit">{kind === "FS" ? t.form.saveFs : t.form.save}</Button>
          <Button variant="line" onClick={() => onClose()}>{t.form.cancel}</Button>
        </div>
      </form>
    </Sheet>
  );
}

export function DocumentsPage() {
  const { docs, loading, pay, unpay, removeDocument, restoreDocument } = useStore();
  const [adding, setAdding] = useState<NewKind | null>(null);
  const [params, setParams] = useSearchParams();
  const filter = params.get("filtr");
  const todayIso = new Date().toISOString().slice(0, 10);
  const shown = [...docs].reverse().filter((d) => !filter || (!d.paid && d.kind !== "FS" && (filter !== "po-terminie" || (!!d.dueDate && d.dueDate < todayIso))));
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
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.documents.title}>
          <table className="at-table stack"><caption className="sr-only">{t.documents.title}</caption>
            <thead><tr><th>{t.documents.cols.number}</th><th>{t.documents.cols.date}</th><th>{t.documents.cols.counterparty}</th><th className="num">{t.documents.cols.amount}</th><th>{t.documents.cols.status}</th><th><span className="sr-only">{t.docCard.title}</span></th></tr></thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id}>
                  <th scope="row" data-label={t.documents.cols.number} className="mono">{d.number}</th>
                  <td data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</td>
                  <td data-label={t.documents.cols.counterparty}>{d.counterparty}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(d.amount)}</td>
                  <td data-label={t.documents.cols.status}>
                    {!d.delegation && (d.kind === "PK" || d.kind === "BO" || d.kind === "WB" || d.kind === "RK") ? <Badge tone="info">{t.documents.manual}</Badge> : d.paid ? <Badge tone="ok">{d.kind === "FS" ? t.documents.received : t.documents.paid}</Badge> : (
                      <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                        <Badge tone={d.dueDate && d.dueDate < todayIso && d.kind !== "FS" ? "bad" : "warn"}>{d.kind === "FS" ? t.documents.toReceive : d.dueDate && d.dueDate < todayIso ? t.documents.overdue(formatDate(d.dueDate)) : t.documents.unpaid}</Badge>
                        <Button variant="line" aria-label={`${d.kind === "FS" ? t.documents.receive : t.documents.pay} ${d.number}`} onClick={async () => { await pay(d.id); setUndo(() => async () => { await unpay(d.id); }); setToast(d.kind === "FS" ? t.toast.received : t.toast.paid); }}>{d.kind === "FS" ? t.documents.receive : t.documents.pay}</Button>
                      </span>
                    )}
                  </td>
                  <td data-label={t.docCard.title}><Link to={`/dokumenty/${d.id}/opis`} aria-label={`${t.docCard.title} ${d.number}`}>{t.docCard.open}</Link>{" "}
                    <Button variant="line" aria-label={`${t.documents.remove} ${d.number}`} onClick={async () => { const gone = await removeDocument(d.id); if (gone) { setUndo(() => async () => { await restoreDocument(gone); }); setToast(t.toast.removed); } }}>{t.documents.remove}</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && adding !== "PK" && adding !== "BO" && <NewInvoice kind={adding} onKind={setAdding} onClose={(saved) => { setAdding(null); if (saved) setToast(t.toast.added); }} />}
      {(adding === "PK" || adding === "BO") && <ManualEntry kind={adding} onKind={setAdding} onClose={(saved) => { setAdding(null); if (saved) setToast(t.toast.addedPk); }} />}
      <div className={toast ? "toast" : "toast sr-only"} role="status">{toast}{undo && <> <Button variant="line" onClick={async () => { await undo(); setUndo(null); setToast(""); }}>{t.toast.undo}</Button></>}</div>
    </>
  );
}
