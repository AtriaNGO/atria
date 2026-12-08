import { useState } from "react";
import { budgetReport, parseMoney, type BudgetLine, type LineState } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { ProjectExtras } from "./ProjectExtras";

const TONE: Record<LineState, "ok" | "warn" | "bad" | "info"> = { ok: "ok", afterShift: "info", withinShift: "warn", overLimit: "bad" };

function NewProject({ onClose }: { onClose: () => void }) {
  const { addProject } = useStore();
  const [v, setV] = useState({ name: "", funder: "", grant: "", start: "", end: "", pct: "10", mode: "change" as "change" | "increase" });
  const [lines, setLines] = useState<{ name: string; plan: string }[]>([{ name: "", plan: "" }]);
  const [touched, setTouched] = useState(false);
  const clean: BudgetLine[] = lines.filter((l) => l.name.trim() && parseMoney(l.plan)).map((l) => ({ id: crypto.randomUUID(), name: l.name.trim(), plan: parseMoney(l.plan)! }));
  const grant = parseMoney(v.grant) ?? 0;
  const sum = clean.reduce((s, l) => s + l.plan, 0);
  const err = { name: v.name.trim() ? null : t.form.errRequired, grant: grant > 0 ? null : t.form.errAmount, end: v.end && v.start && v.end < v.start ? t.projects.errDates : null };
  const ok = !err.name && !err.grant && !err.end && clean.length > 0;
  return (
    <Sheet title={t.projects.new} titleId="np" onClose={onClose}>
      <form noValidate onSubmit={async (e) => { e.preventDefault(); if (!ok) return setTouched(true); await addProject({ name: v.name.trim(), funder: v.funder.trim(), grant, start: v.start, end: v.end, shiftPercent: Number(v.pct) || 0, shiftMode: v.mode, lines: clean }); onClose(); }}>
        <Field label={t.projects.name} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={touched ? err.name : null} />
        <Field label={t.projects.funder} value={v.funder} onChange={(e) => setV({ ...v, funder: e.target.value })} />
        <Field label={t.projects.grant} mono inputMode="decimal" value={v.grant} onChange={(e) => setV({ ...v, grant: e.target.value })} error={touched ? err.grant : null} />
        <Field label={t.projects.start} type="date" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} />
        <Field label={t.projects.end} type="date" value={v.end} onChange={(e) => setV({ ...v, end: e.target.value })} error={err.end} />
        <Field label={t.projects.shift} hint={t.projects.shiftHint} mono inputMode="numeric" value={v.pct} onChange={(e) => setV({ ...v, pct: e.target.value })} />
        <h3 style={{ margin: "16px 0 8px" }}>{t.projects.budget}</h3>
        {lines.map((l, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 8 }}>
            <Field label={`${t.projects.lineName} ${i + 1}`} value={l.name} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
            <Field label={t.projects.plan} mono inputMode="decimal" value={l.plan} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, plan: e.target.value } : x)))} />
          </div>
        ))}
        <Button variant="line" onClick={() => setLines([...lines, { name: "", plan: "" }])}>{t.projects.addLine}</Button>
        {sum !== grant && grant > 0 && sum > 0 && <p role="status" style={{ color: "var(--warn)" }}>{t.projects.sumWarn(formatMoney(sum), formatMoney(grant))}</p>}
        {touched && clean.length === 0 && <p style={{ color: "var(--bad)" }}>{t.projects.errLines}</p>}
        <div className="actions"><Button variant="accent" type="submit">{t.projects.save}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
  );
}

export function ProjectsPage() {
  const { projects, docs, removeProject } = useStore();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.projects.new}</Button>;
  return (
    <>
      <PageHead title={t.projects.title} lead={t.projects.lead} actions={projects.length ? add : undefined} />
      {projects.length === 0 ? <EmptyState title={t.projects.emptyTitle} text={t.projects.emptyText} action={add} /> : projects.map((p) => {
        const mine = docs.filter((d) => d.projectId === p.id);
        const rep = budgetReport(p.lines, p.shiftPercent, p.shiftMode, mine);
        const spent = rep.reduce((s, r) => s + r.spent, 0);
        const pct = p.grant ? Math.min(100, Math.round((spent / p.grant) * 100)) : 0;
        return (
          <section key={p.id} style={{ marginBottom: 24 }} aria-labelledby={`p-${p.id}`}>
            <Card>
              <div className="at-card-top"><h2 id={`p-${p.id}`} style={{ fontSize: 22 }}>{p.name}</h2><Badge>{p.funder || t.projects.noFunder}</Badge></div>
              <p>{p.start && p.end ? `${formatDate(p.start)} – ${formatDate(p.end)}` : ""}</p>
              <div className="at-bar" role="progressbar" aria-label={t.projects.spent} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><span style={{ width: `${pct}%` }} /></div>
              <div className="at-meta"><span>{formatMoney(spent)}</span><span>{formatMoney(p.grant)}</span></div>
              <div className="table-wrap" tabIndex={0} role="region" aria-label={`${t.projects.budget}: ${p.name}`} style={{ marginTop: 16 }}>
                <table className="at-table stack">
                  <caption className="sr-only">{t.projects.budget}</caption>
                  <thead><tr><th>{t.projects.lineName}</th><th className="num">{t.projects.plan}</th><th className="num">{t.projects.spentCol}</th><th className="num">{t.projects.left}</th><th>{t.documents.cols.status}</th></tr></thead>
                  <tbody>{rep.map((r) => (
                    <tr key={r.id}>
                      <th scope="row" style={{ font: "400 16px var(--font-sans)" }}>{r.name}</th>
                      <td data-label={t.projects.plan} className="num">{formatMoney(r.plan)}</td>
                      <td data-label={t.projects.spentCol} className="num">{formatMoney(r.spent)}</td>
                      <td data-label={t.projects.left} className="num">{formatMoney(r.left)}</td>
                      <td data-label={t.documents.cols.status}><Badge tone={TONE[r.state]}>{t.projects.states[r.state]}</Badge></td>
                    </tr>))}</tbody>
                </table>
              </div>
              <ProjectExtras project={p} />
              {removing === p.id ? (
                <div role="group" aria-label={t.projects.removeConfirm(p.name)}>
                  {docs.some((d) => d.projectId === p.id) && <p role="alert">{t.projects.removeBlocked(docs.filter((d) => d.projectId === p.id).length)}</p>}
                  <div className="actions">
                    <Button variant="dark" onClick={async () => { await removeProject(p.id); setRemoving(null); }}>{t.projects.removeConfirm(p.name)}</Button>
                    <Button variant="line" onClick={() => setRemoving(null)}>{t.projects.removeKeep}</Button>
                  </div>
                </div>
              ) : <div className="actions"><Button variant="line" onClick={() => setRemoving(p.id)}>{t.projects.remove}</Button></div>}
            </Card>
          </section>
        );
      })}
      {adding && <NewProject onClose={() => setAdding(false)} />}
    </>
  );
}
