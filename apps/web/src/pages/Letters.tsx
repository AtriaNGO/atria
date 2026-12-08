import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { nextLetterNumber, type LetterDirection } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, NumberField, PageHead, FilterBar } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";
import { useConfirm } from "../useConfirm";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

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
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | LetterDirection>("all");
  const now = today();
  const all = [...letters].filter((l) => filter === "all" || l.direction === filter).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
  const f = useFilters();
  const rows = f.apply(all, { text: (l) => [l.number, l.party, l.subject, l.note], date: (l) => l.date });
  const sm = useShowMore(rows);
  return (
    <>
      <PageHead title={t.letters.title} lead={t.letters.lead} actions={<Button variant="accent" onClick={() => setOpen(true)}>{t.letters.add}</Button>} />
      {letters.length === 0 ? (
        <EmptyState title={t.letters.emptyTitle} text={t.letters.emptyText} action={<Button variant="accent" onClick={() => setOpen(true)}>{t.letters.add}</Button>} />
      ) : (
        <>
          <FilterBar extraActive={filter !== "all" ? 1 : 0} search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} count={rows.length} total={letters.length} onClear={() => { f.clear(); setFilter("all"); }} texts={{ ...t.filters, search: t.filters.searchLetters }}
            extra={<div className="at-seg fb-seg" role="group" aria-label={t.letters.direction}>
              {(["all", "out", "in"] as const).map((k) => (
                <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k}>{k === "all" ? t.letters.filterAll : t.letters[k]}</button>
              ))}
            </div>} />
          <Card className="reg-card">
            <ul className="reg-list">
              {sm.visible.map((l) => {
                const waiting = l.direction === "in" && !!l.replyDue && !l.replied;
                const Icon = l.direction === "in" ? ArrowDownLeft : ArrowUpRight;
                return (
                  <li key={l.id}>
                    <span className={`reg-ico ${l.direction}`} title={t.letters[l.direction]} aria-hidden><Icon /></span>
                    <span className="cell-2">
                      <span className="reg-title">{l.subject}</span>
                      <span className="cell-sub">{l.party} · <span className="mono">{l.number}</span> · <span className="mono">{formatDate(l.date)}</span>{l.note ? ` · ${l.note}` : ""}</span>
                    </span>
                    <span className="reg-status">
                      {waiting ? <Badge tone={l.replyDue! < now ? "bad" : "warn"}>{l.replyDue! < now ? t.letters.overdue : t.letters.awaiting} · {formatDate(l.replyDue!)}</Badge> : l.replied ? <Badge tone="ok">{t.letters.replied}</Badge> : null}
                    </span>
                    <span className="reg-act">
                      {l.direction === "in" && l.replyDue && <Button variant="line" className="at-btn-sm" onClick={() => setLetterReplied(l.id, !l.replied)}>{l.replied ? t.letters.markOpen : t.letters.markReplied}</Button>}
                      <button type="button" className="iconbtn icon-del" title={t.letters.remove} aria-label={`${t.letters.remove}: ${l.subject}`} onClick={() => confirm.ask(`${l.number} ${l.subject}`, () => removeLetter(l.id))}><Trash2 aria-hidden="true" /></button>
                    </span>
                  </li>
                );
              })}
            </ul>{sm.more}
          </Card>
        </>
      )}
      {open && <NewLetter onClose={() => setOpen(false)} />}
      {confirm.dialog}
    </>
  );
}
