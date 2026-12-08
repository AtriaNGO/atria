import { useEffect, useRef, useState, type FormEvent } from "react";
import { parseMoney } from "@atria/domain";
import { Badge, Button, EmptyState, Field, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";

function NewInvoice({ onClose }: { onClose: (saved?: boolean) => void }) {
  const { addInvoice } = useStore();
  const [v, setV] = useState({ counterparty: "", number: "", date: new Date().toISOString().slice(0, 10), amount: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const first = useRef<HTMLDivElement>(null);
  useEffect(() => { first.current?.querySelector("input")?.focus(); }, []);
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
    await addInvoice({ counterparty: v.counterparty.trim(), number: v.number.trim(), date: v.date, amount: amount! });
    onClose(true);
  }
  return (
    <>
      <div className="scrim" onClick={() => onClose()} />
      <form className="sheet" role="dialog" aria-modal="true" aria-labelledby="nf" onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && onClose()} noValidate>
        <h2 id="nf">{t.form.title}</h2>
        <div ref={first}><Field label={t.form.counterparty} error={show("counterparty")} autoComplete="organization" {...bind("counterparty")} /></div>
        <Field label={t.form.number} error={show("number")} {...bind("number")} />
        <Field label={t.form.date} type="date" {...bind("date")} />
        <Field label={t.form.amount} hint={t.form.amountHint} error={show("amount")} mono inputMode="decimal" {...bind("amount")} />
        <div className="actions">
          <Button variant="accent" type="submit">{t.form.save}</Button>
          <Button variant="line" onClick={() => onClose()}>{t.form.cancel}</Button>
        </div>
      </form>
    </>
  );
}

export function DocumentsPage() {
  const { docs, loading, pay } = useStore();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(""), 4000); return () => clearTimeout(id); } }, [toast]);
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.documents.add}</Button>;
  return (
    <>
      <PageHead title={t.documents.title} lead={t.documents.lead} actions={docs.length ? add : undefined} />
      {loading ? <p role="status">Ładowanie…</p> : docs.length === 0 ? (
        <EmptyState title={t.documents.emptyTitle} text={t.documents.emptyText} action={add} />
      ) : (
        <div className="table-wrap">
          <table className="at-table stack">
            <thead><tr><th>{t.documents.cols.number}</th><th>{t.documents.cols.date}</th><th>{t.documents.cols.counterparty}</th><th className="num">{t.documents.cols.amount}</th><th>{t.documents.cols.status}</th></tr></thead>
            <tbody>
              {[...docs].reverse().map((d) => (
                <tr key={d.id}>
                  <td data-label={t.documents.cols.number}>{d.number}</td>
                  <td data-label={t.documents.cols.date}>{formatDate(d.date)}</td>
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
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
