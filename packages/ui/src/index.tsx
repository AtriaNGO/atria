import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import "@fontsource/ledger/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./tokens.css";
import "./components.css";
import "./layout.css";

type Variant = "dark" | "accent" | "line";
export function Button({ variant = "dark", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`at-btn at-btn-${variant} ${className}`} {...p} />;
}

export function Badge({ tone = "info", children }: { tone?: "info" | "ok" | "warn" | "bad"; children: ReactNode }) {
  return <span className={`at-badge at-badge-${tone}`}>{children}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`at-card ${className}`.trim()}>{children}</div>;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string; error?: string | null; mono?: boolean }
export function Field({ label, hint, error, mono, id, ...p }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className="at-field" data-invalid={error ? "true" : undefined}>
      <label htmlFor={fid}>{label}</label>
      {hint && <span className="hint" id={`${fid}-h`}>{hint}</span>}
      <input id={fid} className={mono ? "mono" : undefined} aria-invalid={!!error} aria-describedby={[hint ? `${fid}-h` : "", error ? `${fid}-e` : ""].join(" ").trim() || undefined} {...p} />
      {error && <span className="err" id={`${fid}-e`}>{error}</span>}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty"><h2>{title}</h2><p>{text}</p>{action}</div>;
}

export function PageHead({ title, lead, actions }: { title: string; lead?: string; actions?: ReactNode }) {
  return <div className="page-head"><div><h1>{title}</h1>{lead && <p>{lead}</p>}</div><div>{actions}</div></div>;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** Pułapka fokusu: fokus wchodzi do kontenera, Tab krąży w nim, Escape zamyka, po zamknięciu fokus wraca do wyzwalacza. */
export function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean, onEscape: () => void) {
  const esc = useRef(onEscape);
  esc.current = onEscape;
  useEffect(() => {
    if (!active || !ref.current) return;
    const el = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    (el.querySelector<HTMLElement>("[autofocus],input,select,textarea") ?? el.querySelector<HTMLElement>(FOCUSABLE) ?? el).focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); esc.current(); return; }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus?.(); };
  }, [active, ref]);
}

/** Modalna nakładka: portal do body, reszta aplikacji jest inert. */
export function Sheet({ title, titleId, onClose, children }: { title?: string; titleId: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useEffect(() => {
    const root = document.getElementById("root");
    root?.setAttribute("inert", "");
    return () => root?.removeAttribute("inert");
  }, []);
  return createPortal(
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        {title && <h2 id={titleId}>{title}</h2>}
        {children}
      </div>
    </>,
    document.body,
  );
}
