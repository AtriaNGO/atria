import { useState } from "react";
import { Badge, Button, Card, Field, PageHead } from "@atria/ui";
import { t } from "@atria/i18n";
import { useStore } from "../store";

export function SettingsPage() {
  const { org, orgs, updateOrg, removeOrg, switchOrg } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [name, setName] = useState(org?.name ?? "");
  if (!org) return null;
  return (
    <>
      <PageHead title={t.settings.title} lead={t.settings.lead} />
      <Card>
        <h3>{t.settings.org}</h3>
        <Field label={t.onboarding.name} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && updateOrg({ name: name.trim() })} />
        <p>{t.onboarding.regime}: <Badge>{org.regime === "full" ? t.onboarding.full : t.onboarding.uepik}</Badge> · {t.onboarding.year}: <span className="num">{org.fiscalYear}</span></p>
        {org.example && <p><Badge tone="warn">{t.app.example}</Badge></p>}
      </Card>
      <div style={{ height: 16 }} />
      <Card>
        <h3>{t.settings.orgs}</h3>
        <ul>{orgs.map((o) => <li key={o.id}>{o.name}{o.id === org.id ? ` (${t.settings.current})` : ""}</li>)}</ul>
        <Button variant="line" onClick={() => switchOrg(null)}>{t.settings.addOrg}</Button>
      </Card>
      <div style={{ height: 16 }} />
      <Card>
        <h3>{t.settings.danger}</h3>
        <p>{t.settings.deleteText}</p>
        {confirm ? (
          <div className="actions">
            <Button variant="dark" onClick={() => removeOrg(org.id)}>{t.settings.deleteConfirm(org.name)}</Button>
            <Button variant="line" onClick={() => setConfirm(false)}>{t.form.cancel}</Button>
          </div>
        ) : <Button variant="line" onClick={() => setConfirm(true)}>{t.settings.delete}</Button>}
      </Card>
    </>
  );
}
