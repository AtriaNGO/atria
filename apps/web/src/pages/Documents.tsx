import { useEffect, useRef, useState, type FormEvent } from "react";
import { parseMoney } from "@atria/domain";
import { Badge, Button, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

function NewInvoice({ onClose }: { onClose: (saved?: boolean) => void }) {
  const { addInvoice, projects } = useStore();
  const [more, setMore] = useState(false);
  const [pid, setPid] = useState("");
  const [lid, setLid] = useState("");
  const [v, setV] = useState({ counterparty: "", number: "", date: new Date().toISOString().slice(0, 10), amount: "" });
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
    await addInvoice({ counterparty: v.counterparty.trim(), number: v.number.trim(), date: v.date, amount: amount!, projectId: pid, lineId: lid });
    onClose(true);
  }
  return (
    <Sheet title={t.form.title} titleId="nf" onClose={() => onClose()}>
      <form onSubmit={submit} noValidate>
        <div ref={first}><Field label={t.form.counterparty} error={show("counterparty")} autoComplete="organization" {...bind("counterparty")} /></div>
        <Field label={t.form.number} error={show("number")} {...bind("number")} />
        <Field label={t.form.date} type="date" {...bind("date")} />
        <Field label={t.form.amount} hint={t.form.amountHint} error={show("amount")} mono inputMode="decimal" {...bind("amount")} />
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
          <Button variant="accent" type="submit">{t.form.save}</Button>
          <Button variant="line" onClick={() => onClose()}>{t.form.cancel}</Button>
        </div>
      </form>
    </Sheet>
  );
}

export function DocumentsPage() {
  const { docs, loading, pay } = useStore();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(""), 8000); return () => clearTimeout(id); } }, [toast]);
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.documents.add}</Button>;
  return (
    <>
      <PageHead title={t.documents.title} lead={t.documents.lead} actions={docs.length ? add : undefined} />
      {loading ? <p role="status">Ładowanie…</p> : docs.length === 0 ? (
        <EmptyState title={t.documents.emptyTitle} text={t.documents.emptyText} action={add} />
      ) : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.documents.title}>
          <table className="at-table stack"><caption className="sr-only">{t.documents.title}</caption>
            <thead><tr><th>{t.documents.cols.number}</th><th>{t.documents.cols.date}</th><th>{t.documents.cols.counterparty}</th><th className="num">{t.documents.cols.amount}</th><th>{t.documents.cols.status}</th></tr></thead>
            <tbody>
              {[...docs].reverse().map((d) => (
                <tr key={d.id}>
                  <th scope="row" data-label={t.documents.cols.number} className="mono">{d.number}</th>
                  <td data-label={t.documents.cols.date} className="mono">{formatDate(d.date)}</td>
                  <td data-label={t.documents.cols.counterparty}>{d.counterparty}</td>
                  <td data-label={t.documents.cols.amount} className="num">{formatMoney(d.amount)}</td>
                  <td data-label={t.documents.cols.status}>
                    {d.paid ? <Badge tone="ok">{t.documents.paid}</Badge> : (
                      <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                        <Badge tone="warn">{t.documents.unpaid}</Badge>
                        <Button variant="line" onClick={async () => { await pay(d.id); setToast(t.toast.paid); }}>{t.documents.pay}</Button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && <NewInvoice onClose={(saved) => { setAdding(false); if (saved) setToast(t.toast.added); }} />}
      <div className="toast" role="status" hidden={!toast}>{toast}</div>
    </>
  );
}
