import { useEffect, useState } from "react";
import { Accessibility, X } from "lucide-react";
import { Button, Sheet } from "@atria/ui";
import { t } from "@atria/i18n";

export interface A11y { theme: "auto" | "light" | "dark"; text: "m" | "l" | "xl"; contrast: "normal" | "high"; invert: boolean; links: boolean; spacing: boolean; motion: "on" | "off" }
const KEY = "atria-a11y";
const defaults = (): A11y => ({
  theme: "auto", text: "m", contrast: "normal", invert: false, links: false, spacing: false,
  motion: matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on",
});

export function useA11y() {
  const [s, setS] = useState<A11y>(() => ({ ...defaults(), ...(() => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } })() }));
  useEffect(() => {
    const d = document.documentElement.dataset;
    d.theme = s.theme === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : s.theme; d.text = s.text; d.contrast = s.contrast; d.invert = String(s.invert); d.links = String(s.links); d.spacing = String(s.spacing); d.motion = s.motion;
    localStorage.setItem(KEY, JSON.stringify(s));
  }, [s]);
  return { s, set: (p: Partial<A11y>) => setS({ ...s, ...p }), reset: () => setS(defaults()) };
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="a11y-row" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="at-seg">{options.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}</div>
    </div>
  );
}
function Sw({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" className="at-switch" aria-pressed={on} onClick={() => onChange(!on)}>{label}<i /></button>;
}

export function A11yPanel({ api, onClose }: { api: ReturnType<typeof useA11y>; onClose: () => void }) {
  const { s, set, reset } = api;
  return (
    <Sheet titleId="a11y-t" onClose={onClose}>
        <button className="iconbtn" aria-label={t.common.close} onClick={onClose}><X /></button>
        <h2 id="a11y-t"><Accessibility aria-hidden style={{ verticalAlign: "-3px" }} /> {t.common.a11y}</h2>
        <Seg label="Motyw" value={s.theme} onChange={(theme) => set({ theme })} options={[["auto", "Auto"], ["light", "Jasny"], ["dark", "Ciemny"]]} />
        <Seg label="Rozmiar tekstu" value={s.text} onChange={(text) => set({ text })} options={[["m", "100%"], ["l", "115%"], ["xl", "130%"]]} />
        <Sw label="Wysoki kontrast" on={s.contrast === "high"} onChange={(v) => set({ contrast: v ? "high" : "normal" })} />
        <Sw label="Odwrócone kolory" on={s.invert} onChange={(invert) => set({ invert })} />
        <Sw label="Podkreślone linki" on={s.links} onChange={(links) => set({ links })} />
        <Sw label="Większe odstępy" on={s.spacing} onChange={(spacing) => set({ spacing })} />
        <Sw label="Wstrzymaj animacje" on={s.motion === "off"} onChange={(v) => set({ motion: v ? "off" : "on" })} />
        <div className="actions"><Button variant="line" onClick={reset}>{t.common.resetDefaults}</Button></div>
    </Sheet>
  );
}
