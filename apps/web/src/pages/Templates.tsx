import { useState } from "react";
import { fillTemplate, nextLetterNumber, TEMPLATE_IDS, toWordHtml, unfilledMarkers, type TemplateId } from "@atria/domain";
import { Badge, Button, Card, Field, PageHead } from "@atria/ui";
import { t } from "@atria/i18n";
import { useStore } from "../store";

const today = () => new Date().toISOString().slice(0, 10);
const VAR_KEYS = ["miejscowosc", "data", "adresat", "temat", "osoba", "numer", "podpis"] as const;

export function TemplatesPage() {
  const { org, letters, addLetter } = useStore();
  const [id, setId] = useState<TemplateId>("letter");
  const [vars, setVars] = useState<Record<string, string>>({ data: today() });
  const [edited, setEdited] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  if (!org) return null;
  const base = { organizacja: org.name, nip: org.nip, krs: org.krs, ...vars };
  const generated = fillTemplate(t.templates.bodies[id], base);
  const text = edited ?? generated;
  const missing = unfilledMarkers(text);
  const name = t.templates.names[id];
  const download = () => {
    const url = URL.createObjectURL(new Blob([toWordHtml(name, text)], { type: "application/msword" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/g, "-")}.doc`;
    a.click(); URL.revokeObjectURL(url);
  };
  return (
    <>
      <PageHead title={t.templates.title} lead={t.templates.lead} />
      <div className="no-print">
        <Card>
          <div className="at-field"><label htmlFor="tpl">{t.templates.pick}</label>
            <select id="tpl" value={id} onChange={(e) => { setId(e.target.value as TemplateId); setEdited(null); setDone(false); }}>
              {TEMPLATE_IDS.map((k) => <option key={k} value={k}>{t.templates.names[k]}</option>)}
            </select></div>
          <fieldset className="at-group"><legend>{t.templates.fill}</legend>
            {VAR_KEYS.map((k) => <Field key={k} label={t.templates.vars[k]} type={k === "data" ? "date" : "text"} autoComplete="off" value={vars[k] ?? ""} onChange={(e) => { setVars({ ...vars, [k]: e.target.value }); setEdited(null); }} />)}
          </fieldset>
        </Card>
        <div style={{ height: 16 }} />
        <Card>
          <div className="at-field"><label htmlFor="tpl-text">{t.templates.text}</label>
            <span className="hint">{t.templates.textHint}</span>
            <textarea id="tpl-text" rows={16} value={text} onChange={(e) => setEdited(e.target.value)} /></div>
          <p role="status">{missing.length ? <Badge tone="warn">{t.templates.unfilled(missing.map((m) => `{{${m}}}`).join(", "))}</Badge> : <Badge tone="ok">{t.templates.allFilled}</Badge>}</p>
          <div className="actions">
            <Button variant="accent" onClick={() => window.print()}>{t.templates.print}</Button>
            <Button variant="line" onClick={download}>{t.templates.word}</Button>
            <details className="more"><summary className="at-btn at-btn-line">{t.common.more}</summary>
            <Button variant="line" onClick={async () => {
              const date = vars.data || today();
              await addLetter({ direction: "out", number: nextLetterNumber("out", date, letters), date, party: vars.adresat?.split("\n")[0] || "—", subject: vars.temat || name, replied: false });
              setDone(true);
            }}>{t.templates.register}</Button>
            {edited !== null && <Button variant="line" onClick={() => setEdited(null)}>{t.templates.reset}</Button>}
            </details>
          </div>
          {done && <p role="status">{t.templates.registered}</p>}
        </Card>
      </div>
      <pre className="resolution print-only">{text}</pre>
    </>
  );
}
