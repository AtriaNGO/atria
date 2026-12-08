import { useState } from "react";
import { nextLetterNumber, type LetterDirection } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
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
  return (
    <Sheet title={t.letters.add} titleId="nl" onClose={onClose}>
      <form noValidate onSubmit={async (e) => {
        e.preventDefault();
        if (err.number || err.party || err.subject) return setTouched(true);
        await addLetter({ direction: dir, number: number.trim(), date, party: v.party.trim(), subject: v.subject.trim(), replyDue: dir === "in" && v.replyDue ? v.replyDue : undefined, replied: false, note: v.note.trim() || undefined });
        onClose();
      }}>
        <fieldset className="at-group"><legend>{t.letters.direction}</legend>
          {(["out", "in"] as const).map((k) => (
            <label key={k} className="at-check"><input type="radio" name="dir" checked={dir === k} onChange={() => { setDir(k); setNumberEdit(null); }} /> {t.letters[k]}</label>
          ))}
        </fieldset>
        <Field label={t.letters.date} type="date" value={date} onChange={(e) => { setDate(e.target.value); setNumberEdit(null); }} />
        <Field label={t.letters.number} hint={t.letters.numberHint} mono value={number} error={touched ? err.number : null} onChange={(e) => setNumberEdit(e.target.value)} />
        <Field label={dir === "out" ? t.letters.partyOut : t.letters.partyIn} autoComplete="off" value={v.party} error={touched ? err.party : null} onChange={(e) => setV({ ...v, party: e.target.value })} />
        <Field label={t.letters.subject} autoComplete="off" value={v.subject} error={touched ? err.subject : null} onChange={(e) => setV({ ...v, subject: e.target.value })} />
        {dir === "in" && <Field label={t.letters.replyDue} hint={t.letters.replyDueHint} type="date" value={v.replyDue} onChange={(e) => setV({ ...v, replyDue: e.target.value })} />}
        <div className="actions"><Button variant="accent" type="submit">{t.letters.save}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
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
        <Card>
          <div className="actions" role="group" aria-label={t.letters.direction}>
            {(["all", "out", "in"] as const).map((k) => (
              <Button key={k} variant={filter === k ? "dark" : "line"} onClick={() => setFilter(k)} aria-pressed={filter === k}>{k === "all" ? t.letters.filterAll : t.letters[k]}</Button>
            ))}
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.letters.title}>
            <table>
              <caption className="sr-only">{t.letters.title}</caption>
              <thead><tr><th>{t.letters.number}</th><th>{t.letters.date}</th><th>{t.letters.party}</th><th>{t.letters.subject}</th><th>{t.letters.status}</th><th><span className="sr-only">{t.letters.remove}</span></th></tr></thead>
              <tbody>
                {rows.map((l) => {
                  const waiting = l.direction === "in" && !!l.replyDue && !l.replied;
                  return (
                    <tr key={l.id}>
                      <td data-label={t.letters.number} className="num">{l.number}</td>
                      <td data-label={t.letters.date}>{formatDate(l.date)}</td>
                      <td data-label={t.letters.party}>{l.party}</td>
                      <td data-label={t.letters.subject}>{l.subject}</td>
                      <td data-label={t.letters.status}>
                        {waiting ? <Badge tone={l.replyDue! < now ? "bad" : "warn"}>{l.replyDue! < now ? t.letters.overdue : t.letters.awaiting} · {formatDate(l.replyDue!)}</Badge> : l.replied ? <Badge tone="ok">{t.letters.replied}</Badge> : null}
                      </td>
                      <td className="actions">
                        {l.direction === "in" && l.replyDue && <Button variant="line" onClick={() => setLetterReplied(l.id, !l.replied)}>{l.replied ? t.letters.markOpen : t.letters.markReplied}</Button>}
                        <Button variant="line" onClick={() => removeLetter(l.id)}>{t.letters.remove}</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {open && <NewLetter onClose={() => setOpen(false)} />}
    </>
  );
}
