import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { formatMoney as fm, parseMoney, type Document, type UepikCost, type UepikRevenue } from "@atria/domain";
import { Button, ConfirmDialog, Field, Sheet } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useStore } from "./store";

const money = (g: number) => fm(g).replace(/\s?zł$/, "");

/** Kwotę można zmienić, gdy wszystkie zapisy dokumentu mają tę samą kwotę (faktura, operacja, wpis UEPiK). Rachunek z ZUS i PIT liczy się z umowy. */
export const amountEditable = (d: Document) => !d.payroll && (d.entries.length === 0 || d.entries.every((e) => e.amount === d.entries[0]!.amount));

function EditDocument({ doc, onClose }: { doc: Document; onClose: () => void }) {
  const { docs, updateDocument } = useStore();
  const [v, setV] = useState({ number: doc.number, date: doc.date, counterparty: doc.counterparty, description: doc.description, amount: money(doc.amount), dueDate: doc.dueDate ?? "" });
  const [cat, setCat] = useState(doc.uepik ? (doc.uepik.revenue ? `r:${doc.uepik.revenue}` : `c:${doc.uepik.cost}`) : "");
  const [donation, setDonation] = useState(!!doc.uepik?.donation);
  const [touched, setTouched] = useState(false);
  const canAmount = amountEditable(doc);
  const amount = parseMoney(v.amount);
  const err = {
    number: !v.number.trim() ? t.form.errRequired : docs.some((d) => d.id !== doc.id && d.number === v.number.trim()) ? t.edit.errNumberUsed : null,
    amount: canAmount && !(amount && amount > 0) ? t.form.errAmount : null,
    date: v.date ? null : t.form.errRequired,
  };
  const save = async () => {
    if (err.number || err.amount || err.date) return setTouched(true);
    const a = canAmount ? amount! : doc.amount;
    const [dir, k] = cat.split(":");
    const uepik = doc.uepik ? { ...doc.uepik, revenue: dir === "r" ? (k as UepikRevenue) : undefined, cost: dir === "c" ? (k as UepikCost) : undefined, donation: dir === "r" && donation ? true : undefined } : undefined;
    await updateDocument({ ...doc, number: v.number.trim(), date: v.date, counterparty: v.counterparty.trim(), description: v.description.trim(), amount: a, dueDate: v.dueDate || undefined,
      entries: a !== doc.amount ? doc.entries.map((e) => ({ ...e, amount: a })) : doc.entries, ...(uepik ? { uepik } : {}) });
    onClose();
  };
  return (
    <Sheet title={`${t.edit.title}: ${doc.number}`} titleId="edoc" onClose={onClose}>
      <Field required label={t.documents.cols.number} mono value={v.number} error={touched ? err.number : null} onChange={(e) => setV({ ...v, number: e.target.value })} />
      <Field required label={t.form.date} type="date" value={v.date} error={touched ? err.date : null} onChange={(e) => setV({ ...v, date: e.target.value })} />
      <Field label={t.documents.cols.counterparty} value={v.counterparty} onChange={(e) => setV({ ...v, counterparty: e.target.value })} />
      <Field label={t.edit.description} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
      {canAmount
        ? <Field required label={t.form.amount} mono inputMode="decimal" value={v.amount} error={touched ? err.amount : null} onChange={(e) => setV({ ...v, amount: e.target.value })} hint={doc.entries.length ? t.edit.amountHint : undefined} />
        : <p className="hint">{t.edit.amountLocked(formatMoney(doc.amount))}</p>}
      {!doc.paid && (doc.kind === "FZ" || doc.kind === "FS") && <Field label={t.edit.dueDate} type="date" value={v.dueDate} onChange={(e) => setV({ ...v, dueDate: e.target.value })} />}
      {doc.uepik && (
        <div className="at-field"><label htmlFor="ecat">{t.edit.category}</label>
          <select id="ecat" value={cat} onChange={(e) => setCat(e.target.value)}>
            {Object.entries(t.uepik.revenues).map(([k, l]) => <option key={k} value={`r:${k}`}>{t.uepik.revenue}: {l}</option>)}
            {Object.entries(t.uepik.costs).map(([k, l]) => <option key={k} value={`c:${k}`}>{t.uepik.cost}: {l}</option>)}
          </select>
          {cat.startsWith("r:") && <label className="at-check"><input type="checkbox" checked={donation} onChange={(e) => setDonation(e.target.checked)} /> {t.uepik.isDonation}</label>}
        </div>
      )}
      <p className="hint">{t.edit.auditNote}</p>
      <div className="actions"><Button variant="accent" onClick={() => void save()}>{t.edit.save}</Button></div>
    </Sheet>
  );
}

/** Edycja i usuwanie dokumentu z dowolnej tabeli: ikony w wierszu, okno edycji i potwierdzenie usunięcia (z możliwością cofnięcia). */
export function useDocActions() {
  const { removeDocument, restoreDocument, pushUndo } = useStore();
  const [editing, setEditing] = useState<Document | null>(null);
  const [deleting, setDeleting] = useState<Document | null>(null);
  const buttons = (d: Document) => (
    <span className="row-acts">
      <button type="button" className="iconbtn icon-act" title={t.edit.title} aria-label={`${t.edit.title}: ${d.number}`} onClick={() => setEditing(d)}><Pencil aria-hidden /></button>
      <button type="button" className="iconbtn icon-del" title={t.documents.remove} aria-label={`${t.documents.remove} ${d.number}`} onClick={() => setDeleting(d)}><Trash2 aria-hidden /></button>
    </span>
  );
  const dialogs = (
    <>
      {editing && <EditDocument doc={editing} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDialog title={t.edit.deleteTitle} text={t.edit.deleteText(deleting.number, deleting.counterparty, formatMoney(deleting.amount))} confirmLabel={t.edit.deleteConfirm} cancelLabel={t.form.cancel}
        onClose={() => setDeleting(null)} onConfirm={async () => { const gone = await removeDocument(deleting.id); if (gone) pushUndo(t.toast.removedItem(gone.number), async () => { await restoreDocument(gone); }); }} />}
    </>
  );
  return { buttons, dialogs };
}
