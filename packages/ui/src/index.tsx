import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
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

export function Card({ children }: { children: ReactNode }) {
  return <div className="at-card">{children}</div>;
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
