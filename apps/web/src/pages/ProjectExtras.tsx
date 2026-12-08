import { useState } from "react";
import { Trash2 } from "lucide-react";
import { contributionSummary, indicatorState, parseMoney, type ContributionKind, type IndicatorState, type Project } from "@atria/domain";
import { Badge, Button, Field, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useConfirm } from "../useConfirm";

const TONE: Record<IndicatorState, "ok" | "warn" | "bad" | "info"> = { noValue: "info", done: "ok", aboveMin: "ok", belowAfterEnd: "bad", atRisk: "warn", inProgress: "info" };
const KINDS: ContributionKind[] = ["financial", "personal", "inkind"];
const today = () => new Date().toISOString().slice(0, 10);

function AddIndicator({ project, onClose }: { project: Project; onClose: () => void }) {
  const { updateProject } = useStore();
  const [v, setV] = useState({ name: "", target: "", threshold: "80" });
  const [, setTouched] = useState(false);
  const target = Number(v.target.replace(",", "."));
  const err = { name: v.name.trim() ? null : t.form.errRequired, target: target > 0 ? null : t.extras.errTarget };
  return (
    <Sheet title={t.extras.addIndicator} titleId={`ai-${project.id}`} onClose={onClose}>
      <form noValidate onSubmit={async (e) => {
        e.preventDefault();
        if (err.name || err.target) return setTouched(true);
        await updateProject(project.id, { indicators: [...(project.indicators ?? []), { id: crypto.randomUUID(), name: v.name.trim(), target, achieved: 0, threshold: Number(v.threshold) || 80 }] });
        onClose();
      }}>
        <Field label={t.extras.indName} value={v.name} error={err.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        <Field label={t.extras.target} mono inputMode="decimal" value={v.target} error={err.target} onChange={(e) => setV({ ...v, target: e.target.value })} />
        <Field label={t.extras.threshold} hint={t.extras.thresholdHint} mono inputMode="numeric" value={v.threshold} onChange={(e) => setV({ ...v, threshold: e.target.value })} />
        <div className="actions"><Button variant="accent" type="submit">{t.extras.saveIndicator}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
  );
}

function AddContribution({ project, onClose }: { project: Project; onClose: () => void }) {
  const { updateProject } = useStore();
  const [v, setV] = useState({ kind: "financial" as ContributionKind, description: "", amount: "", date: today() });
  const [, setTouched] = useState(false);
  const amount = parseMoney(v.amount) ?? 0;
  const err = { description: v.description.trim() ? null : t.form.errRequired, amount: amount > 0 ? null : t.form.errAmount };
  return (
    <Sheet title={t.extras.addContribution} titleId={`ac-${project.id}`} onClose={onClose}>
      <form noValidate onSubmit={async (e) => {
        e.preventDefault();
        if (err.description || err.amount) return setTouched(true);
        await updateProject(project.id, { contributions: [...(project.contributions ?? []), { id: crypto.randomUUID(), kind: v.kind, description: v.description.trim(), amount, date: v.date }] });
        onClose();
      }}>
        <div className="at-field"><label htmlFor="ck">{t.extras.cKind}</label>
          <select id="ck" value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value as ContributionKind })}>{KINDS.map((k) => <option key={k} value={k}>{t.extras.kinds[k]}</option>)}</select></div>
        <Field label={t.extras.cDesc} value={v.description} error={err.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        <Field label={t.extras.cAmount} mono inputMode="decimal" value={v.amount} error={err.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} />
        <Field label={t.extras.cDate} type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
        <div className="actions"><Button variant="accent" type="submit">{t.extras.saveContribution}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
  );
}

export function ProjectExtras({ project, part }: { project: Project; part: "indicators" | "contributions" }) {
  const { updateProject, pushUndo } = useStore();
  const confirm = useConfirm();
  const [sheet, setSheet] = useState<"indicator" | "contribution" | null>(null);
  const inds = project.indicators ?? [];
  const cons = project.contributions ?? [];
  const sum = contributionSummary(cons);
  const setAchieved = (id: string, value: string) =>
    updateProject(project.id, { indicators: inds.map((i) => (i.id === id ? { ...i, achieved: Math.max(0, Number(value.replace(",", ".")) || 0) } : i)) });
  return (
    <>
      {part === "indicators" && <>
      {inds.length === 0 ? <p>{t.extras.indicatorsEmpty}</p> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={`${t.extras.indicators}: ${project.name}`}>
          <table className="at-table stack"><caption className="sr-only">{t.extras.indicators}</caption>
            <thead><tr><th>{t.extras.indName}</th><th className="num">{t.extras.target}</th><th className="num">{t.extras.achieved}</th><th>{t.documents.cols.status}</th></tr></thead>
            <tbody>{inds.map((i) => {
              const s = indicatorState(i, project, today());
              return (
                <tr key={i.id}>
                  <th scope="row" data-label={t.extras.indName}>{i.name}</th>
                  <td data-label={t.extras.target} className="num">{i.target}</td>
                  <td data-label={t.extras.achieved} className="num">
                    <input aria-label={`${t.extras.updateValue}: ${i.name}`} className="mono" style={{ width: 90, textAlign: "right" }} inputMode="decimal" defaultValue={i.achieved} onBlur={(e) => void setAchieved(i.id, e.target.value)} />
                  </td>
                  <td data-label={t.documents.cols.status}><Badge tone={TONE[s]}>{t.extras.states[s]}</Badge></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      )}
      <div className="actions"><Button variant="line" onClick={() => setSheet("indicator")}>{t.extras.addIndicator}</Button></div>
      </>}
      {part === "contributions" && <>
      {cons.length === 0 ? <p>{t.extras.contributionsEmpty}</p> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={`${t.extras.contributions}: ${project.name}`}>
          <table className="at-table stack"><caption className="sr-only">{t.extras.contributions}</caption>
            <thead><tr><th>{t.extras.cDesc}</th><th>{t.extras.cKind}</th><th>{t.extras.cDate}</th><th className="num">{t.extras.cAmount}</th><th /></tr></thead>
            <tbody>{cons.map((c) => (
              <tr key={c.id}>
                <th scope="row" data-label={t.extras.cDesc}>{c.description}</th>
                <td data-label={t.extras.cKind}>{t.extras.kinds[c.kind]}</td>
                <td data-label={t.extras.cDate} className="mono">{formatDate(c.date)}</td>
                <td data-label={t.extras.cAmount} className="num">{formatMoney(c.amount)}</td>
                <td className="num"><button type="button" className="iconbtn icon-del" title={t.extras.remove} aria-label={`${t.extras.remove}: ${c.description}`} onClick={() => confirm.ask(c.description, async () => { await updateProject(project.id, { contributions: cons.filter((x) => x.id !== c.id) }); pushUndo(t.toast.removedItem(c.description), () => updateProject(project.id, { contributions: cons })); })}><Trash2 aria-hidden="true" /></button></td>
              </tr>))}
            </tbody>
          </table>
          <p><strong>{t.extras.total}:</strong> <span className="mono">{formatMoney(sum.total)}</span></p>
        </div>
      )}
      <div className="actions"><Button variant="line" onClick={() => setSheet("contribution")}>{t.extras.addContribution}</Button></div>
      </>}
      {sheet === "indicator" && <AddIndicator project={project} onClose={() => setSheet(null)} />}
      {sheet === "contribution" && <AddContribution project={project} onClose={() => setSheet(null)} />}
      {confirm.dialog}
    </>
  );
}
