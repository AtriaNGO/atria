import { useState } from "react";
import { Trash2 } from "lucide-react";
import { nextLetterNumber, type LetterDirection } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, NumberField, PageHead } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";

const today = () => new Date().toISOString().slice(0, 10);

function NewLetter({ onClose }: { onClose: () => void }) {
  const { letters, addLetter } = useStore();
  const [dir, setDir] = useState<LetterDirection>("out");
  const [date, setDate] = useState(today());
  const [numberEdit, setNumberEdit] = useState<string | null>(null);
  const [v, setV] = useState({ party: "", subject: "", replyDue: "", note: "" });
  const [touched, setTouched] = useState(false);
  const number = numberEdit ?? nextLetterNumber(dir, date, letters);
  const err = {
    number: !number.trim() ? t.form.errRequired : letters.some((l) => l.number === number.trim()) ? t.letters.errNumberUsed : null,
    party: v.party.trim() ? null : t.form.errRequired,
    subject: v.subject.trim() ? null : t.form.errRequired,
  };
  const save = async () => {
    if (err.number || err.party || err.subject) return setTouched(true);
    await addLetter({ direction: dir, number: number.trim(), date, party: v.party.trim(), subject: v.subject.trim(), replyDue: dir === "in" && v.replyDue ? v.replyDue : undefined, replied: false, note: v.note.trim() || undefined });
    onClose();
  };
  return (
    <AppWizard title={t.letters.add} titleId="nl" onClose={onClose} saveLabel={t.letters.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.letters.direction, value: t.letters[dir] }, { label: t.letters.number, value: number }, { label: t.letters.date, value: formatDate(date) },
        { label: dir === "out" ? t.letters.partyOut : t.letters.partyIn, value: v.party.trim() }, { label: t.letters.subject, value: v.subject.trim() },
        ...(dir === "in" ? [{ label: t.letters.replyDue, value: v.replyDue ? formatDate(v.replyDue) : "" }] : []),
      ]}
      steps={[
        { title: t.letters.stepWhat, valid: !err.number, content: (
          <>
            <fieldset className="at-group"><legend>{t.letters.direction}</legend>
              {(["out", "in"] as const).map((k) => (
                <label key={k} className="at-check"><input type="radio" name="dir" checked={dir === k} onChange={() => { setDir(k); setNumberEdit(null); }} /> {t.letters[k]}</label>
              ))}
            </fieldset>
            <Field label={t.letters.date} type="date" value={date} onChange={(e) => { setDate(e.target.value); setNumberEdit(null); }} />
            <NumberField label={t.letters.number} auto={nextLetterNumber(dir, date, letters)} value={numberEdit} onChange={setNumberEdit} error={touched ? err.number : null} texts={t.numbers} />
          </>) },
        { title: t.letters.stepWho, valid: !err.party && !err.subject, content: (
          <>
            <Field required label={dir === "out" ? t.letters.partyOut : t.letters.partyIn} autoComplete="off" value={v.party} error={touched ? err.party : null} onChange={(e) => setV({ ...v, party: e.target.value })} />
            <Field required label={t.letters.subject} autoComplete="off" value={v.subject} error={touched ? err.subject : null} onChange={(e) => setV({ ...v, subject: e.target.value })} />
            {dir === "in" && <Field label={t.letters.replyDue} hint={t.letters.replyDueHint} type="date" value={v.replyDue} onChange={(e) => setV({ ...v, replyDue: e.target.value })} />}
          </>) },
      ]} />
  );
}

export function LettersPage() {
  const { letters, setLetterReplied, removeLetter } = useStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | LetterDirection>("all");
  const now = today();
  const rows = [...letters].filter((l) => filter === "all" || l.direction === filter).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
  return (
    <>
      <PageHead title={t.letters.title} lead={t.letters.lead} actions={<Button variant="accent" onClick={() => setOpen(true)}>{t.letters.add}</Button>} />
      {letters.length === 0 ? (
        <EmptyState title={t.letters.emptyTitle} text={t.letters.emptyText} action={<Button variant="accent" onClick={() => setOpen(true)}>{t.letters.add}</Button>} />
      ) : (
        <>
          <div className="at-seg" style={{ marginBottom: "var(--space-4)" }} role="group" aria-label={t.letters.direction}>
            {(["all", "out", "in"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k}>{k === "all" ? t.letters.filterAll : t.letters[k]}</button>
            ))}
          </div>
          <div className="item-grid">
            {rows.map((l) => {
              const waiting = l.direction === "in" && !!l.replyDue && !l.replied;
              return (
                <Card key={l.id} className="item-card">
                  <div className="at-card-top"><h3>{l.subject}</h3>
                    {waiting ? <Badge tone={l.replyDue! < now ? "bad" : "warn"}>{l.replyDue! < now ? t.letters.overdue : t.letters.awaiting} · {formatDate(l.replyDue!)}</Badge> : l.replied ? <Badge tone="ok">{t.letters.replied}</Badge> : null}
                  </div>
                  <p>{l.party}</p>
                  <div className="at-meta"><span>{l.number}</span><span>{formatDate(l.date)}</span></div>
                  <div className="item-foot">
                    <span className="grow" />
                    {l.direction === "in" && l.replyDue && <Button variant="line" onClick={() => setLetterReplied(l.id, !l.replied)}>{l.replied ? t.letters.markOpen : t.letters.markReplied}</Button>}
                    <button type="button" className="iconbtn" title={t.letters.remove} aria-label={`${t.letters.remove}: ${l.subject}`} onClick={() => void removeLetter(l.id)}><Trash2 aria-hidden="true" /></button>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
      {open && <NewLetter onClose={() => setOpen(false)} />}
    </>
  );
}
