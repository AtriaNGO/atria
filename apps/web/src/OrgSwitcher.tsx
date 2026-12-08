import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import type { Organization } from "@atria/domain";
import { t } from "@atria/i18n";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const sub = (o: Organization) => `${o.regime === "uepik" ? t.account.regime.uepik : t.account.regime.full} · ${t.account.year(o.fiscalYear)}`;

/** Przełącznik organizacji (konto): awatar z inicjałami, nazwa, forma ewidencji. Lista otwiera się do góry, bo stoi na dole menu. */
export function OrgSwitcher({ orgs, current, onSwitch, onAdd, samples = [], onSample }: { orgs: Organization[]; current: Organization; onSwitch: (id: string) => void; onAdd: () => void; samples?: { regime: "full" | "uepik"; label: string }[]; onSample?: (regime: "full" | "uepik") => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = [...(root.current?.querySelectorAll<HTMLButtonElement>(".org-pop button") ?? [])];
        const i = items.indexOf(document.activeElement as HTMLButtonElement);
        items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus(); e.preventDefault();
      }
    };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    root.current?.querySelector<HTMLButtonElement>(".org-pop button[aria-current='true']")?.focus();
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  return (
    <div className="org-switch" ref={root}>
      <button ref={trigger} type="button" className="org-trigger" aria-haspopup="true" aria-expanded={open} aria-label={`${t.common.organization}: ${current.name}`} onClick={() => setOpen(!open)}>
        <span className="org-av" aria-hidden>{initials(current.name)}</span>
        <span className="org-txt"><strong>{current.name}</strong><span>{sub(current)}</span></span>
        <ChevronsUpDown size={16} aria-hidden />
      </button>
      {open && (
        <div className="org-pop" role="group" aria-label={t.account.switchTitle}>
          <p className="org-pop-h">{t.account.switchTitle}</p>
          {orgs.map((o) => (
            <button key={o.id} type="button" aria-current={o.id === current.id ? "true" : undefined} onClick={() => { if (o.id !== current.id) onSwitch(o.id); close(); }}>
              <span className="org-av" aria-hidden>{initials(o.name)}</span>
              <span className="org-txt"><strong>{o.name}</strong><span>{sub(o)}{o.example ? ` · ${t.account.example}` : ""}</span></span>
              {o.id === current.id && <><Check size={16} aria-hidden /><span className="sr-only">{t.account.current}</span></>}
            </button>
          ))}
          {samples.length > 0 && onSample && <p className="org-pop-h">{t.account.samplesTitle}</p>}
          {onSample && samples.map((s) => (
            <button key={s.regime} type="button" onClick={() => { setOpen(false); onSample(s.regime); }}>
              <span className="org-av org-av-add" aria-hidden><Plus size={16} /></span><span className="org-txt"><strong>{s.label}</strong><span>{t.account.example}</span></span>
            </button>
          ))}
          <button type="button" className="org-add" onClick={() => { setOpen(false); onAdd(); }}><span className="org-av org-av-add" aria-hidden><Plus size={16} /></span><span className="org-txt"><strong>{t.account.addOrg}</strong></span></button>
        </div>
      )}
    </div>
  );
}
