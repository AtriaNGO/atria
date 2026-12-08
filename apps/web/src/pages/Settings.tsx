import { useEffect, useState } from "react";
import { parseBackup, type Backup, type BackupSummary } from "@atria/data";
import { Badge, Button, Card, Field, PageHead } from "@atria/ui";
import { formatDate, t } from "@atria/i18n";
import { useStore } from "../store";
import { groupsFor } from "../nav";

export function SettingsPage() {
  const { org, orgs, docs, projects, updateOrg, removeOrg, switchOrg, loadSample, exportBackup, previewBackup, restoreBackup } = useStore();
  const [pending, setPending] = useState<{ backup: Backup; summary: BackupSummary; file: string } | null>(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [tab, setTab] = useState<"general" | "nav">("general");
  const [name, setName] = useState(org?.name ?? "");
  useEffect(() => { setName(org?.name ?? ""); }, [org?.id, org?.name]);
  const [last, setLast] = useState<string | null>(org ? localStorage.getItem(`atria-backup-${org.id}`) : null);
  if (!org) return null;
  const download = async () => {
    const b = await exportBackup();
    const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `atria-kopia-${org.name.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/g, "-")}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(url);
    localStorage.setItem(`atria-backup-${org.id}`, new Date().toISOString().slice(0, 10)); setLast(new Date().toISOString().slice(0, 10));
  };
  const pick = async (f: File | undefined) => {
    setMsg(null); setPending(null);
    if (!f) return;
    const res = parseBackup(await f.text());
    if (!res.ok) { setMsg({ tone: "bad", text: t.settings.backup.errors[res.error] }); return; }
    setPending({ backup: res.backup, summary: await previewBackup(res.backup), file: f.name });
  };
  return (
    <>
      <PageHead title={t.settings.title} lead={t.settings.lead} />
      <div className="at-seg proj-tabs" style={{ marginTop: 0 }} role="group" aria-label={t.settings.title}>
        <button type="button" aria-pressed={tab === "general"} onClick={() => setTab("general")}>{t.settings.tabGeneral}</button>
        <button type="button" aria-pressed={tab === "nav"} onClick={() => setTab("nav")}>{t.settings.nav.title}</button>
      </div>
      {tab === "nav" ? <NavSettings /> : (
      <div className="settings-grid">
      <Card>
        <h2 className="h3">{t.settings.org}</h2>
        <Field label={t.onboarding.name} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && name.trim() !== org.name && updateOrg({ name: name.trim() })} />
        <p>{t.onboarding.regime}: <strong>{org.regime === "full" ? t.onboarding.full : t.onboarding.uepik}</strong> · {t.onboarding.year}: <span className="num">{org.fiscalYear}</span></p>
        {org.example && <p><Badge tone="warn">{t.app.example}</Badge></p>}
      </Card>
      <Card>
        <h2 className="h3">{t.settings.orgs}</h2>
        <ul className="plain dash-list org-list">{orgs.map((o) => <li key={o.id}><span>{o.name}</span>{o.id === org.id ? <Badge tone="info">{t.settings.current}</Badge> : <Button variant="line" aria-label={`${t.settings.switchTo} ${o.name}`} onClick={() => switchOrg(o.id)}>{t.settings.switchTo}</Button>}</li>)}</ul>
        <Button variant="line" onClick={() => switchOrg(null)}>{t.settings.addOrg}</Button>
      </Card>
      <Card>
        <h2 className="h3">{t.settings.samplesTitle}</h2>
        <p>{t.settings.samplesText}</p>
        <div className="actions">
          <Button variant="accent" onClick={() => void loadSample("full")}>{t.settings.sampleFull}</Button>
          <Button variant="line" onClick={() => void loadSample("uepik")}>{t.settings.sampleUepik}</Button>
        </div>
      </Card>
      <Card>
        <h2 className="h3">{t.settings.backup.title}</h2>
        <p>{t.settings.backup.text}</p>
        <p className="muted">{last ? t.settings.backup.last(formatDate(last)) : t.settings.backup.never}</p>
        <div className="actions">
          <Button variant="dark" onClick={download}>{t.settings.backup.download}</Button>
          <label className="at-btn at-btn-line at-file" style={{ cursor: "pointer" }}>
            {t.settings.backup.restore}
            <input type="file" accept="application/json,.json" style={{ position: "absolute", opacity: 0, width: 1, height: 1 }} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        {msg && <p role={msg.tone === "bad" ? "alert" : "status"} style={{ color: msg.tone === "bad" ? "var(--bad)" : undefined }}>{msg.text}</p>}
        {pending && (
          <div role="group" aria-label={t.settings.backup.chosen}>
            <p><strong>{pending.file}</strong><br />{t.settings.backup.summary({ ...pending.summary })}</p>
            <p className="muted">{pending.summary.exists ? t.settings.backup.existsNote : t.settings.backup.newNote}</p>
            <div className="actions">
              <Button variant="dark" onClick={async () => { await restoreBackup(pending.backup); setPending(null); setMsg({ tone: "ok", text: t.settings.backup.done }); }}>{t.settings.backup.confirm}</Button>
              <Button variant="line" onClick={() => setPending(null)}>{t.settings.backup.cancel}</Button>
            </div>
          </div>
        )}
      </Card>
      <Card>
        <h2 className="h3">{t.settings.danger}</h2>
        <p>{t.settings.deleteText}</p>
        <p className="muted">{t.settings.deleteScope(docs.length, projects.length)}</p>
        {confirm ? (
          <div className="actions">
            <Button variant="dark" onClick={() => removeOrg(org.id)}>{t.settings.deleteConfirm(org.name)}</Button>
            <Button variant="line" onClick={() => setConfirm(false)}>{t.form.cancel}</Button>
          </div>
        ) : <Button variant="line" onClick={() => setConfirm(true)}>{t.settings.delete}</Button>}
      </Card>
      </div>
      )}
    </>
  );
}

/** Dostosowanie menu bocznego: przełącznik przy każdej pozycji, zmiany od razu widać w menu. Pulpit zostaje zawsze. */
function NavSettings() {
  const { org, updateOrg } = useStore();
  if (!org) return null;
  const hidden = new Set(org.navHidden ?? []);
  const toggle = (to: string) => {
    const next = new Set(hidden);
    if (next.has(to)) next.delete(to); else next.add(to);
    void updateOrg({ navHidden: [...next] });
  };
  const groups = groupsFor(org.regime === "uepik");
  const shown = groups.reduce((n, g) => n + g.items.filter((i) => i.locked || !hidden.has(i.to)).length, 0);
  const all = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <div className="nav-set-head">
        <p className="muted">{t.settings.nav.lead} <strong>{t.settings.nav.count(shown, all)}</strong></p>
        <div className="actions">
          <Button variant="line" className="at-btn-sm" disabled={hidden.size === 0} onClick={() => void updateOrg({ navHidden: [] })}>{t.settings.nav.reset}</Button>
        </div>
      </div>
      <div className="nav-set-grid">
        {groups.map((g, gi) => (
          <Card key={gi} className="nav-set-card">
            <h2 className="h3">{g.title || t.settings.nav.start}</h2>
            <ul className="nav-set-list">
              {g.items.map((i) => {
                const on = i.locked || !hidden.has(i.to);
                return (
                  <li key={i.to}>
                    <button type="button" className="at-switch" aria-pressed={on} disabled={i.locked} onClick={() => toggle(i.to)}>
                      <span className="nav-set-label"><i.icon aria-hidden />{i.label}{i.locked && <span className="cell-sub"> · {t.settings.nav.locked}</span>}</span>
                      <i aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
