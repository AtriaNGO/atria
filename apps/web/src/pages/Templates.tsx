import { useState, type ComponentType } from "react";
import { Award, Camera, ClipboardList, FilePlus, FileSignature, Gift, HandHeart, ListChecks, X, BadgeCheck, Mail, PenLine, Scale, StickyNote } from "lucide-react";
import { fillTemplate, nextDraftNumber, nextLetterNumber, TEMPLATE_IDS, toWordHtml, unfilledMarkers, type TemplateId } from "@atria/domain";
import { Badge, Button, Card, Field, NumberField, PageHead } from "@atria/ui";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";
import { useConfirm } from "../useConfirm";

const today = () => new Date().toISOString().slice(0, 10);
const VAR_KEYS = ["miejscowosc", "data", "adresat", "temat", "osoba", "podpis"] as const;
const ICONS: Record<TemplateId, ComponentType<{ "aria-hidden"?: boolean }>> = {
  blank: FilePlus, letter: Mail, statement: PenLine, certificate: BadgeCheck, note: StickyNote, protocol: ClipboardList, resolution: Scale,
  volunteer: HandHeart, volunteerCert: Award, donation: Gift, attendance: ListChecks, proxy: FileSignature, image: Camera,
};
const NUMBERED: TemplateId[] = ["letter", "resolution"];

export function TemplatesPage() {
  const { org, letters, addLetter, drafts, saveDraft, removeDraft, updateOrg } = useStore();
  const confirm = useConfirm();
  const [id, setId] = useState<TemplateId>("letter");
  const [vars, setVars] = useState<Record<string, string>>({ data: today() });
  const [edited, setEdited] = useState<string | null>(null);
  const [manualNo, setManualNo] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | undefined>();
  const [draftName, setDraftName] = useState("");
  const [head, setHead] = useState<{ header: string; footer: string } | null>(null);
  const [msg, setMsg] = useState("");
  if (!org) return null;
  const date = vars.data || today();
  const autoNo = nextDraftNumber(id, date, drafts.filter((d) => d.id !== draftId), letters);
  const number = manualNo ?? autoNo;
  const base = { organizacja: org.name, nip: org.nip, krs: org.krs, numer: number, ...vars, data: formatDate(date) };
  const generated = fillTemplate(t.templates.bodies[id], base);
  const text = edited ?? generated;
  const missing = unfilledMarkers(text);
  const name = t.templates.names[id];
  const header = head?.header ?? org.letterhead ?? "";
  const footer = head?.footer ?? org.letterFooter ?? "";
  const full = [header, text, footer].filter((x) => x.trim()).join("\n\n") + "\n\n\n" + t.templates.generatedBy;
  const pick = (k: TemplateId) => { setId(k); setEdited(null); setManualNo(null); setDraftId(undefined); setDraftName(""); setMsg(""); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toWordHtml(name, full)], { type: "application/msword" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/g, "-")}.doc`;
    a.click(); URL.revokeObjectURL(url);
  };
  const save = async () => {
    const sid = await saveDraft({ id: draftId, template: id, name: draftName.trim() || `${name}, ${formatDate(date)}`, date, number, vars, body: text });
    setDraftId(sid); setMsg(t.templates.draftSaved);
  };
  const open = (d: (typeof drafts)[number]) => {
    setId(d.template as TemplateId); setVars(d.vars); setEdited(d.body); setManualNo(d.number); setDraftId(d.id); setDraftName(d.name); setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const sorted = [...drafts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    <>
      <PageHead title={t.templates.title} lead={t.templates.lead} />
      <div className="no-print tpl-layout">
        <aside className="tpl-aside">
        <section aria-labelledby="tpl-h">
          <h2 id="tpl-h" className="h-sec">{t.templates.pick}</h2>
          <div className="tiles tiles-compact">
            {TEMPLATE_IDS.map((k) => { const Icon = ICONS[k]; return (
              <button key={k} type="button" className="tile" title={t.templates.descs[k]} aria-pressed={k === id} onClick={() => pick(k)}>
                <Icon aria-hidden /><strong>{t.templates.names[k]}</strong><span className="sr-only">{t.templates.descs[k]}</span>
              </button>
            ); })}
          </div>
        </section>
        </aside>
        <div className="tpl-main">
        <Card className="tpl-fields">
          <fieldset className="at-group"><legend>{t.templates.fill}</legend>
            {NUMBERED.includes(id) && <NumberField label={id === "letter" ? t.templates.numberLetter : t.templates.numberResolution} auto={autoNo} value={manualNo} onChange={(v) => { setManualNo(v); setEdited(null); }} texts={t.numbers} />}
            {VAR_KEYS.map((k) => <Field key={k} label={t.templates.vars[k]} type={k === "data" ? "date" : "text"} autoComplete="off" value={vars[k] ?? ""} onChange={(e) => { setVars({ ...vars, [k]: e.target.value }); setEdited(null); }} />)}
          </fieldset>
        </Card>
        <Card className="tpl-text">
          <div className="at-field"><label htmlFor="tpl-text">{t.templates.text}</label>
            <span className="hint">{t.templates.textHint}</span>
            <textarea id="tpl-text" rows={7} value={text} onChange={(e) => setEdited(e.target.value)} /></div>
          <p role="status">{missing.length ? <Badge tone="warn">{t.templates.unfilled(missing.map((m) => `{{${m}}}`).join(", "))}</Badge> : <Badge tone="ok">{t.templates.allFilled}</Badge>}</p>
          <Field label={t.templates.draftName} hint={t.templates.draftNameHint} autoComplete="off" value={draftName} onChange={(e) => setDraftName(e.target.value)} />
          <div className="actions">
            <Button variant="accent" onClick={save}>{t.templates.saveDraft}</Button>
            <Button variant="line" onClick={() => window.print()}>{t.templates.print}</Button>
            <details className="more"><summary className="at-btn at-btn-line">{t.common.more}</summary>
              <Button variant="line" onClick={download}>{t.templates.word}</Button>
              <Button variant="line" onClick={async () => {
                await addLetter({ direction: "out", number: id === "letter" ? number : nextLetterNumber("out", date, letters), date, party: vars.adresat?.split("\n")[0] || "—", subject: vars.temat || name, replied: false });
                setMsg(t.templates.registered);
              }}>{t.templates.register}</Button>
              {edited !== null && <Button variant="line" onClick={() => setEdited(null)}>{t.templates.reset}</Button>}
            </details>
          </div>
          <p role="status">{msg}</p>
        </Card>
        <Card className="tpl-extra">
        <section className="tpl-drafts" aria-labelledby="dr-h">
          <h2 id="dr-h" className="tpl-sub">{t.templates.drafts}</h2>
          {sorted.length === 0 ? <p className="muted">{t.templates.draftsEmpty}</p> : (
            <ul className="draft-chips">
              {sorted.map((d) => (
                <li key={d.id} className={d.id === draftId ? "is-open" : undefined}>
                  <button type="button" className="draft-open" title={`${t.templates.names[d.template as TemplateId] ?? d.template} · ${d.number} · ${t.templates.draftUpdated} ${formatDate(d.updatedAt.slice(0, 10))}`} aria-label={`${t.templates.draftOpen}: ${d.name}`} onClick={() => open(d)}>{d.name}</button>
                  <button type="button" className="draft-del" title={t.templates.draftRemove} aria-label={`${t.templates.draftRemove}: ${d.name}`} onClick={() => confirm.ask(d.name, () => removeDraft(d.id))}><X aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <details className="card-details tpl-lh">
          <summary><strong>{t.templates.letterhead}</strong><span className="hint">{t.templates.letterheadLead}</span></summary>
          <Card>
            <div className="at-field"><label htmlFor="lh">{t.templates.header}</label><span className="hint">{t.templates.headerHint}</span>
              <textarea id="lh" rows={3} value={header} onChange={(e) => setHead({ header: e.target.value, footer })} /></div>
            <div className="at-field"><label htmlFor="lf">{t.templates.footer}</label>
              <textarea id="lf" rows={2} value={footer} onChange={(e) => setHead({ header, footer: e.target.value })} /></div>
            <div className="actions"><Button variant="line" onClick={async () => { await updateOrg({ letterhead: header, letterFooter: footer }); setHead(null); setMsg(t.templates.letterheadSaved); }}>{t.templates.letterheadSave}</Button></div>
          </Card>
        </details>
        </Card>
        </div>
      </div>
      <pre className="resolution print-only">{full}</pre>
      {confirm.dialog}
    </>
  );
}
