import { useEffect, useState } from "react";
import type { AuditEntry } from "@atria/data";
import { Badge, EmptyState, FilterBar, FilterSelect, PageHead } from "@atria/ui";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";
import { useFilters } from "../useFilters";
import { useShowMore } from "../useShowMore";

const TONE = { create: "ok", update: "warn", delete: "bad", event: "info" } as const;
const time = (iso: string) => `${formatDate(iso.slice(0, 10))} ${new Date(iso).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}`;
const field = (k: string) => t.audit.fields[k] ?? k;

/** Historia zmian: kto, kiedy i co zmienił. Tylko do odczytu. */
export function AuditLogPage() {
  const { listAudit, docs, projects, people, letters, equipment, applications, drafts } = useStore();
  const [log, setLog] = useState<AuditEntry[]>([]);
  const [entity, setEntity] = useState("");
  const f = useFilters();
  useEffect(() => { void listAudit().then(setLog); }, [listAudit, docs, projects, people, letters, equipment, applications, drafts]);
  const shown = f.apply(log, { text: (e) => [e.label, e.actor, ...(e.changes ?? []).flatMap((c) => [field(c.field), c.before, c.after])], date: (e) => e.at.slice(0, 10), kind: (e) => e.action })
    .filter((e) => !entity || e.entity === entity);
  const sm = useShowMore(shown);
  return (
    <>
      <PageHead title={t.audit.title} lead={t.audit.lead} />
      {log.length === 0 ? <EmptyState title={t.audit.title} text={t.audit.empty} /> : (
        <>
          <FilterBar extraActive={[f.kind, entity].filter(Boolean).length} search={f.search} onSearch={f.setSearch} dateFrom={f.from} dateTo={f.to} onDates={f.setDates} count={shown.length} total={log.length} onClear={() => { f.clear(); setEntity(""); }} texts={{ ...t.filters, search: t.audit.searchPh }}
            extra={<>
              <FilterSelect label={t.audit.cols.what} value={f.kind} onChange={f.setKind} options={[{ value: "", label: t.filters.all }, ...Object.entries(t.audit.actions).map(([value, label]) => ({ value, label }))]} />
              <FilterSelect label={t.audit.cols.item} value={entity} onChange={setEntity} options={[{ value: "", label: t.filters.all }, ...Object.entries(t.audit.entities).map(([value, label]) => ({ value, label }))]} />
            </>} />
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.audit.title} style={{ ["--table-offset" as string]: "400px" }}>
            <table className="at-table stack audit-table">
              <caption className="sr-only">{t.audit.title}</caption>
              <thead><tr><th>{t.audit.cols.when}</th><th>{t.audit.cols.what}</th><th>{t.audit.cols.item}</th><th>{t.audit.cols.changes}</th><th>{t.audit.cols.who}</th></tr></thead>
              <tbody>
                {sm.visible.map((e) => (
                  <tr key={e.id}>
                    <td data-label={t.audit.cols.when} className="mono">{time(e.at)}</td>
                    <td data-label={t.audit.cols.what}><Badge tone={TONE[e.action]}>{t.audit.actions[e.action]}</Badge> <span className="cell-sub">{t.audit.entities[e.entity]}</span></td>
                    <td data-label={t.audit.cols.item}>{e.label}</td>
                    <td data-label={t.audit.cols.changes}>
                      {e.changes?.length ? (
                        <ul className="audit-changes">{e.changes.map((c, i) => <li key={i}><span className="cell-sub">{field(c.field)}:</span> <del>{c.before}</del> → <strong>{c.after}</strong></li>)}</ul>
                      ) : <span className="cell-sub">–</span>}
                    </td>
                    <td data-label={t.audit.cols.who} className="cell-sub">{e.actor}</td>
                  </tr>
                ))}
              </tbody>
            </table>{sm.more}
          </div>
        </>
      )}
    </>
  );
}
