import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { budgetReport, shiftRange, isProjectCost, parseMoney, projectWarnings, type BudgetLine, type LineState, type Project } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, PageHead, Sheet } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useConfirm } from "../useConfirm";
import { AppWizard } from "../Wizard";
import { ProjectExtras } from "./ProjectExtras";

const TONE: Record<LineState, "ok" | "warn" | "bad" | "info"> = { ok: "ok", afterShift: "info", withinShift: "warn", overLimit: "bad" };

const money = (g: number) => (g / 100).toFixed(2).replace(".", ",");

/** Formularz projektu: tworzenie i edycja. Pozycje użyte w dokumentach zachowują identyfikator i nie można ich usunąć. */
function ProjectForm({ project, onClose }: { project?: Project; onClose: () => void }) {
  const { addProject, updateProject, docs } = useStore();
  const [v, setV] = useState({ name: project?.name ?? "", funder: project?.funder ?? "", grant: project ? money(project.grant) : "", start: project?.start ?? "", end: project?.end ?? "", pct: String(project?.shiftPercent ?? 10), mode: (project?.shiftMode ?? "change") as "change" | "increase" });
  const [lines, setLines] = useState<{ id?: string; name: string; plan: string }[]>(project ? project.lines.map((l) => ({ id: l.id, name: l.name, plan: money(l.plan) })) : [{ name: "", plan: "" }]);
  const used = (id?: string) => !!id && docs.some((d) => d.projectId === project?.id && d.lineId === id);
  const [touched, setTouched] = useState(false);
  const clean: BudgetLine[] = lines.filter((l) => l.name.trim() && parseMoney(l.plan)).map((l) => ({ id: l.id ?? crypto.randomUUID(), name: l.name.trim(), plan: parseMoney(l.plan)!, base: project?.lines.find((x) => x.id === l.id)?.base }));
  const grant = parseMoney(v.grant) ?? 0;
  const sum = clean.reduce((s, l) => s + l.plan, 0);
  const pctNum = Number(v.pct.replace(",", "."));
  const err = { pct: Number.isFinite(pctNum) && pctNum >= 0 && pctNum <= 100 ? null : t.projects.errPct, name: v.name.trim() ? null : t.form.errRequired, grant: grant > 0 ? null : t.form.errAmount, end: v.end && v.start && v.end < v.start ? t.projects.errDates : null };
  const ok = !err.name && !err.grant && !err.end && !err.pct && clean.length > 0;
  const save = async () => {
    if (!ok) return setTouched(true);
    const data = { name: v.name.trim(), funder: v.funder.trim(), grant, start: v.start, end: v.end, shiftPercent: pctNum, shiftMode: v.mode, lines: clean };
    if (project) await updateProject(project.id, data); else await addProject(data);
    onClose();
  };
  return (
    <AppWizard title={project ? t.projects.editTitle : t.projects.new} titleId="np" onClose={onClose} saveLabel={t.projects.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.projects.name, value: v.name.trim() }, { label: t.projects.funder, value: v.funder.trim() }, { label: t.projects.grant, value: grant ? formatMoney(grant) : "" },
        { label: t.projects.start, value: v.start ? formatDate(v.start) : "" }, { label: t.projects.end, value: v.end ? formatDate(v.end) : "" },
        { label: t.projects.shift, value: `${v.pct}% (${v.mode === "change" ? t.projects.modeChange : t.projects.modeIncrease})` },
        ...clean.map((l, i) => ({ label: `${t.projects.lineName} ${i + 1}`, value: `${l.name}: ${formatMoney(l.plan)}` })),
        ...(sum !== grant && grant > 0 && sum > 0 ? [{ label: t.common.check, value: t.projects.sumWarn(formatMoney(sum), formatMoney(grant)) }] : []),
      ]}
      steps={[
        { title: t.projects.stepBasics, valid: !err.name && !err.grant, content: (
          <>
            <Field required label={t.projects.name} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={touched ? err.name : null} />
            <Field label={t.projects.funder} value={v.funder} onChange={(e) => setV({ ...v, funder: e.target.value })} />
            <Field required label={t.projects.grant} mono inputMode="decimal" value={v.grant} onChange={(e) => setV({ ...v, grant: e.target.value })} error={touched ? err.grant : null} />
          </>) },
        { title: t.projects.stepRules, valid: !err.end && !err.pct, content: (
          <>
            <Field label={t.projects.start} type="date" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} />
            <Field label={t.projects.end} type="date" value={v.end} onChange={(e) => setV({ ...v, end: e.target.value })} error={err.end} />
            <Field label={t.projects.shift} hint={t.projects.shiftHint} mono inputMode="numeric" value={v.pct} onChange={(e) => setV({ ...v, pct: e.target.value })} error={err.pct} />
            <div className="at-field"><label htmlFor="pm">{t.projects.shiftMode}</label><span className="hint">{t.projects.shiftModeHint}</span>
              <select id="pm" value={v.mode} onChange={(e) => setV({ ...v, mode: e.target.value as "change" | "increase" })}><option value="change">{t.projects.modeChange}</option><option value="increase">{t.projects.modeIncrease}</option></select></div>
          </>) },
        { title: t.projects.budget, valid: clean.length > 0, content: (
          <>
            {lines.map((l, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 8 }}>
                <Field required label={`${t.projects.lineName} ${i + 1}`} value={l.name} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <Field required label={t.projects.plan} mono inputMode="decimal" value={l.plan} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, plan: e.target.value } : x)))} />
              </div>
            ))}
            {lines.length > 1 && lines.map((l, i) => !used(l.id) && <Button key={i} variant="line" onClick={() => setLines(lines.filter((_, j) => j !== i))}>{t.projects.removeLine(i + 1)}</Button>)}
            <Button variant="line" onClick={() => setLines([...lines, { name: "", plan: "" }])}>{t.projects.addLine}</Button>
            {sum !== grant && grant > 0 && sum > 0 && <p role="status" style={{ color: "var(--warn)" }}>{t.projects.sumWarn(formatMoney(sum), formatMoney(grant))}</p>}
            {touched && clean.length === 0 && <p style={{ color: "var(--bad)" }}>{t.projects.errLines}</p>}
          </>) },
      ]} />
  );
}

/** Przesunięcie środków między pozycjami z kontrolą dozwolonego zakresu (kwota z umowy ± procent). */
function ShiftSheet({ project, onClose }: { project: Project; onClose: () => void }) {
  const { shiftProjectFunds, docs } = useStore();
  const spentOf = (id: string) => docs.filter((d) => d.projectId === project.id && d.lineId === id && isProjectCost(d)).reduce((s, d) => s + d.amount, 0);
  const lineBy = (id: string) => project.lines.find((l) => l.id === id);
  const [v, setV] = useState({ from: project.lines[0]?.id ?? "", to: project.lines[1]?.id ?? "", amount: "" });
  const [error, setError] = useState<string | null>(null);
  return (
    <Sheet title={t.projects.shiftTitle} titleId="sh" onClose={onClose}>
      <form noValidate onSubmit={async (e) => {
        e.preventDefault();
        const amount = parseMoney(v.amount) ?? 0;
        const res = await shiftProjectFunds(project.id, v.from, v.to, amount);
        if (res) return setError(t.projects.shiftErr[res]);
        onClose();
      }}>
        <div className="at-field"><label htmlFor="shf">{t.projects.shiftFrom}</label>
          <select id="shf" value={v.from} onChange={(e) => setV({ ...v, from: e.target.value })}>{project.lines.map((l) => <option key={l.id} value={l.id}>{l.name} ({formatMoney(l.plan)})</option>)}</select>
          {lineBy(v.from) && <span className="hint">{t.projects.shiftTake(formatMoney(Math.max(0, lineBy(v.from)!.plan - Math.max(shiftRange(lineBy(v.from)!.base ?? lineBy(v.from)!.plan, project.shiftPercent, project.shiftMode).min, spentOf(v.from)))))}</span>}</div>
        <div className="at-field"><label htmlFor="sht">{t.projects.shiftTo}</label>
          <select id="sht" value={v.to} onChange={(e) => setV({ ...v, to: e.target.value })}>{project.lines.map((l) => <option key={l.id} value={l.id} disabled={l.id === v.from}>{l.name} ({formatMoney(l.plan)})</option>)}</select>
          {lineBy(v.to) && <span className="hint">{t.projects.shiftAdd(formatMoney(Math.max(0, shiftRange(lineBy(v.to)!.base ?? lineBy(v.to)!.plan, project.shiftPercent, project.shiftMode).max - lineBy(v.to)!.plan)))}</span>}</div>
        <p className="muted">{t.projects.shiftHelp}</p>
        <Field label={t.projects.shiftAmount} mono inputMode="decimal" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} error={error} />
        <div className="actions"><Button variant="accent" type="submit">{t.projects.shiftDo}</Button><Button variant="line" onClick={onClose}>{t.form.cancel}</Button></div>
      </form>
    </Sheet>
  );
}

export function ProjectsPage() {
  const { projects, docs, removeProject } = useStore();
  const confirm = useConfirm();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [params, setParams] = useSearchParams();
  const editId = params.get("edytuj");
  useEffect(() => {
    const p = editId ? projects.find((x) => x.id === editId) : undefined;
    if (p) { setEditing(p); setParams({}, { replace: true }); }
  }, [editId, projects, setParams]);
  const [shifting, setShifting] = useState<Project | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const todayIso = new Date().toISOString().slice(0, 10);
  const found = projects.filter((x) => !q.trim() || `${x.name} ${x.funder}`.toLowerCase().includes(q.trim().toLowerCase()));
  const [tab, setTab] = useState<"budget" | "indicators" | "contributions">("budget");
  // Nowo dodany projekt od razu staje się wybrany.
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    const ids = new Set(projects.map((p) => p.id));
    if (known.current) { const added = projects.find((p) => !known.current!.has(p.id)); if (added) { setSelId(added.id); setTab("budget"); } }
    known.current = ids;
  }, [projects]);
  const sel = projects.find((x) => x.id === selId) ?? projects[0];
  const stats = (p: Project) => {
    const mine = docs.filter((d) => d.projectId === p.id && isProjectCost(d));
    const rep = budgetReport(p.lines, p.shiftPercent, p.shiftMode, mine);
    const spent = rep.reduce((s, r) => s + r.spent, 0);
    return { mine, rep, spent, pct: p.grant ? Math.min(100, Math.round((spent / p.grant) * 100)) : 0 };
  };
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.projects.new}</Button>;
  return (
    <>
      <PageHead title={t.projects.title} lead={t.projects.lead} actions={projects.length ? add : undefined} />
      {projects.length === 0 ? <EmptyState title={t.projects.emptyTitle} text={t.projects.emptyText} action={add} /> : sel && (() => {
        const p = sel;
        const { mine, rep, spent, pct } = stats(p);
        const warns = projectWarnings(p, mine);
        return (
          <div className="proj-layout">
            <div className="proj-side">
            <label className="fb-search proj-search">
              <Search aria-hidden />
              <span className="sr-only">{t.projects.search}</span>
              <input type="search" value={q} placeholder={t.projects.search} onChange={(e) => setQ(e.target.value)} />
            </label>
            <p className="hint proj-count" aria-live="polite">{t.filters.results(found.length, projects.length)}</p>
            <nav className="proj-pick" aria-label={t.projects.title}>
              {found.length === 0 && <p className="hint">{t.projects.noMatch}</p>}
              {found.map((x) => {
                const st = stats(x);
                const stage = x.start > todayIso ? "planned" : x.end < todayIso ? "done" : "running";
                return (
                  <button key={x.id} type="button" className="at-card proj-pick-item" aria-current={x.id === p.id ? "true" : undefined} onClick={() => { setSelId(x.id); setTab("budget"); }}>
                    <span className="proj-pick-top"><h3>{x.name}</h3><Badge tone={stage === "planned" ? "info" : stage === "done" ? "ok" : "warn"}>{t.projects.stages[stage]}</Badge></span>
                    <span className="muted">{x.funder || t.projects.noFunder}</span>
                    <span className="at-bar" aria-hidden="true"><span style={{ width: `${st.pct}%` }} /></span>
                    <span className="at-meta"><span>{formatMoney(st.spent)}</span><span>{formatMoney(x.grant)}</span></span>
                  </button>
                );
              })}
            </nav>
            </div>
            <section aria-labelledby={`p-${p.id}`} className="proj-detail">
            <Card>
              <div className="at-card-top"><h2 id={`p-${p.id}`} style={{ fontSize: 22 }}>{p.name}</h2><span className="muted">{p.funder || t.projects.noFunder}</span></div>
              <p>{p.start && p.end ? `${formatDate(p.start)} – ${formatDate(p.end)}` : ""}</p>
              {warns.length > 0 && <ul className="plain" aria-label={t.projects.warnings}>{warns.map((w) => <li key={w.code}><Badge tone="warn">{t.projects.attention}</Badge> {t.projects.warn[w.code](w.count ?? 0, formatMoney(w.spent ?? 0), formatMoney(w.grant ?? 0))}</li>)}</ul>}
              <div className="at-bar" role="progressbar" aria-label={t.projects.spent} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><span style={{ width: `${pct}%` }} /></div>
              <div className="at-meta"><span>{formatMoney(spent)}</span><span>{formatMoney(p.grant)}</span></div>
              <div className="at-seg proj-tabs" role="group" aria-label={p.name}>
                {(["budget", "indicators", "contributions"] as const).map((k) => (
                  <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{k === "budget" ? t.projects.budget : k === "indicators" ? t.extras.indicators : t.extras.contributions}</button>
                ))}
              </div>
              {tab === "budget" && <>
              <div className="table-wrap" tabIndex={0} role="region" aria-label={`${t.projects.budget}: ${p.name}`}>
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
              </>}
              {tab !== "budget" && <ProjectExtras project={p} part={tab} />}
              <div className="actions"><Button variant="line" onClick={() => setEditing(p)}>{t.projects.edit}</Button><details className="more"><summary className="at-btn at-btn-line">{t.common.more}</summary>{p.lines.length > 1 && <Button variant="line" onClick={() => setShifting(p)}>{t.projects.shiftBtn}</Button>}<Button variant="line" onClick={() => confirm.ask(p.name, () => removeProject(p.id))}>{t.projects.remove}</Button></details></div>
            </Card>
            </section>
          </div>
        );
      })()}
      {adding && <ProjectForm onClose={() => setAdding(false)} />}
      {shifting && <ShiftSheet project={shifting} onClose={() => setShifting(null)} />}
      {editing && <ProjectForm project={editing} onClose={() => setEditing(null)} />}
      {confirm.dialog}
    </>
  );
}
