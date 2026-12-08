import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { applicationSummary, canCreateProject, parseMoney, STATUS_ORDER, type ApplicationStatus } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, PageHead } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { ConfirmRemove } from "../ConfirmRemove";

const TONE: Record<ApplicationStatus, "ok" | "warn" | "bad" | "info"> = { draft: "info", submitted: "warn", awarded: "ok", rejected: "bad" };

function NewApplication({ onClose }: { onClose: () => void }) {
  const { addApplication } = useStore();
  const [v, setV] = useState({ name: "", funder: "", amount: "", status: "draft" as ApplicationStatus, resultDate: "" });
  const [touched, setTouched] = useState(false);
  const amount = parseMoney(v.amount) ?? 0;
  const err = { name: v.name.trim() ? null : t.form.errRequired, amount: amount > 0 ? null : t.form.errAmount };
  const save = async () => {
    if (err.name || err.amount) return setTouched(true);
    await addApplication({ name: v.name.trim(), funder: v.funder.trim(), amount, status: v.status, resultDate: v.resultDate || undefined });
    onClose();
  };
  return (
    <AppWizard title={t.applications.new} titleId="na" onClose={onClose} saveLabel={t.applications.save} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.applications.name, value: v.name.trim() }, { label: t.applications.funder, value: v.funder.trim() }, { label: t.applications.amount, value: amount ? formatMoney(amount) : "" },
        { label: t.applications.status, value: t.applications.statuses[v.status] }, { label: t.applications.resultDate, value: v.resultDate ? formatDate(v.resultDate) : "" },
      ]}
      steps={[
        { title: t.applications.stepWhat, valid: !err.name && !err.amount, content: (
          <>
            <Field required label={t.applications.name} value={v.name} error={touched ? err.name : null} onChange={(e) => setV({ ...v, name: e.target.value })} />
            <Field label={t.applications.funder} value={v.funder} onChange={(e) => setV({ ...v, funder: e.target.value })} />
            <Field required label={t.applications.amount} mono inputMode="decimal" value={v.amount} error={touched ? err.amount : null} onChange={(e) => setV({ ...v, amount: e.target.value })} />
          </>) },
        { title: t.applications.stepStatus, valid: true, content: (
          <>
            <div className="at-field"><label htmlFor="ast">{t.applications.status}</label>
              <select id="ast" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value as ApplicationStatus })}>
                {STATUS_ORDER.map((s) => <option key={s} value={s}>{t.applications.statuses[s]}</option>)}
              </select></div>
            <Field label={t.applications.resultDate} type="date" value={v.resultDate} onChange={(e) => setV({ ...v, resultDate: e.target.value })} />
          </>) },
      ]} />
  );
}

export function ApplicationsPage() {
  const { applications, setApplicationStatus, removeApplication, createProjectFromApplication } = useStore();
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const sum = applicationSummary(applications);
  const add = <Button variant="accent" onClick={() => setAdding(true)}>{t.applications.new}</Button>;
  return (
    <>
      <PageHead title={t.applications.title} lead={t.applications.lead} actions={applications.length ? add : undefined} />
      {applications.length === 0 ? <EmptyState title={t.applications.emptyTitle} text={t.applications.emptyText} action={add} /> : (
        <>
          <div className="cards">
            {STATUS_ORDER.map((s) => (
              <Card key={s}><div>{t.applications.statuses[s]}</div><div className="stat">{formatMoney(sum[s].sum)}</div><p className="muted">{t.applications.summary(sum[s].count)}</p></Card>
            ))}
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.applications.title}>
            <table className="at-table stack"><caption className="sr-only">{t.applications.title}</caption>
              <thead><tr><th>{t.applications.name}</th><th>{t.applications.funder}</th><th className="num">{t.applications.amount}</th><th>{t.applications.status}</th><th>{t.applications.resultDate}</th><th /></tr></thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a.id}>
                    <th scope="row" data-label={t.applications.name}>{a.name}</th>
                    <td data-label={t.applications.funder}>{a.funder || t.projects.noFunder}</td>
                    <td data-label={t.applications.amount} className="num">{formatMoney(a.amount)}</td>
                    <td data-label={t.applications.status}>
                      <Badge tone={TONE[a.status]}>{t.applications.statuses[a.status]}</Badge>{" "}
                      <select aria-label={`${t.applications.changeStatus}: ${a.name}`} value={a.status} onChange={(e) => void setApplicationStatus(a.id, e.target.value as ApplicationStatus)}>
                        {STATUS_ORDER.map((s) => <option key={s} value={s}>{t.applications.statuses[s]}</option>)}
                      </select>
                    </td>
                    <td data-label={t.applications.resultDate} className="mono">{a.resultDate ? formatDate(a.resultDate) : "–"}</td>
                    <td>
                      {canCreateProject(a) && <Button variant="accent" onClick={async () => { const id = await createProjectFromApplication(a.id); if (id) navigate(`/projekty?edytuj=${id}`); }}>{t.applications.createProject}</Button>}
                      {a.projectId && <Link to="/projekty">{t.applications.openProject}</Link>}{" "}
                      <ConfirmRemove label={t.applications.remove} name={a.name} onConfirm={() => removeApplication(a.id)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {adding && <NewApplication onClose={() => setAdding(false)} />}
    </>
  );
}
