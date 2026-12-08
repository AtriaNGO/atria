import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import "@fontsource/ledger/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./tokens.css";
import "./components.css";
import "./layout.css";
import "./mobile.css";
export * from "./filters";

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

/** Numer nadawany automatycznie. Zmiana ręczna jest świadoma (przycisk), z możliwością powrotu do numeru automatycznego. */
export function NumberField({ label, auto, value, onChange, error, texts }: { label: string; auto: string; value: string | null; onChange: (v: string | null) => void; error?: string | null; texts: { auto: string; change: string; back: string } }) {
  const id = useId();
  const editing = value !== null;
  return (
    <div className="at-field numfield" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>{label}</label>
      <span className="hint" id={`${id}-h`}>{editing ? "" : texts.auto}</span>
      <div className="numrow">
        <input id={id} className="mono" readOnly={!editing} value={editing ? value : auto} aria-describedby={`${id}-h`} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="at-btn at-btn-line" onClick={() => onChange(editing ? null : auto)}>{editing ? texts.back : texts.change}</button>
      </div>
      {error && <span className="err" role="alert">{error}</span>}
    </div>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string; error?: string | null; mono?: boolean; /** Pokaż błąd od razu (formularze bez <form>, np. kroki onboardingu po próbie przejścia dalej). */ forceShow?: boolean }
export function Field({ label, hint, error: rawError, mono, id, onBlur, forceShow, ...p }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Błąd pokazujemy po opuszczeniu pola albo po próbie zapisu formularza (zasada 5.2), nie w trakcie pierwszego wpisywania.
  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) return;
    const on = () => setSeen(true);
    form.addEventListener("submit", on, true);
    return () => form.removeEventListener("submit", on, true);
  }, []);
  const error = seen || forceShow ? rawError : null;
  return (
    <div className="at-field" data-invalid={error ? "true" : undefined} ref={box}>
      <label htmlFor={fid}>{label}{p.required && <span className="req"> ({sheetTexts.required})</span>}</label>
      {hint && <span className="hint" id={`${fid}-h`}>{hint}</span>}
      <input id={fid} className={mono ? "mono" : undefined} aria-invalid={!!error} aria-describedby={[hint ? `${fid}-h` : "", error ? `${fid}-e` : ""].join(" ").trim() || undefined} onBlur={(e) => { setSeen(true); onBlur?.(e); }} {...p} />
      {error && <span className="err" role="alert" id={`${fid}-e`}>{error}</span>}
    </div>
  );
}

export function EmptyState({ title, text, action, level = 2, alert = false }: { title: string; text: string; action?: ReactNode; level?: 1 | 2; alert?: boolean }) {
  const H = level === 1 ? "h1" : "h2";
  return <div className="empty" role={alert ? "alert" : undefined}><H>{title}</H><p>{text}</p>{action}</div>;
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

export interface SheetTexts { discardText: string; discard: string; keep: string; close: string; required: string }
let sheetTexts: SheetTexts = { discardText: "Masz niezapisane zmiany.", discard: "Odrzuć zmiany", keep: "Wróć do formularza", close: "Zamknij", required: "wymagane" };
/** Teksty ostrzeżenia o niezapisanych zmianach dostarcza aplikacja (i18n), UI nie zna języka. */
export function setSheetTexts(t: SheetTexts) { sheetTexts = t; }

/** Modalna nakładka: portal do body, reszta aplikacji jest inert. Zamknięcie tłem lub Escape przy wpisanych danych pyta o odrzucenie. */
export function Sheet({ title, titleId, onClose, children, variant = "modal" }: { title?: string; titleId: string; onClose: () => void; children: React.ReactNode; variant?: "modal" | "side" }) {
  const ref = useRef<HTMLDivElement>(null);
  const dirty = useRef(false);
  const [asking, setAsking] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const requestClose = () => { if (asking) setAsking(false); else if (dirty.current) setAsking(true); else onClose(); };
  useEffect(() => { if (asking) keepRef.current?.focus(); else if (dirty.current) ref.current?.querySelector<HTMLElement>(".sheet-close")?.focus(); }, [asking]);
  // Efekt z `inert` musi być przed pułapką fokusu: przy zamknięciu najpierw zdejmujemy `inert`, potem fokus wraca do wyzwalacza.
  useEffect(() => {
    const root = document.getElementById("root");
    root?.setAttribute("inert", "");
    return () => root?.removeAttribute("inert");
  }, []);
  useFocusTrap(ref, true, requestClose);
  return createPortal(
    <>
      <div className="scrim" onClick={requestClose} />
      <div className={variant === "modal" ? "sheet sheet-modal" : "sheet"} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} onInput={() => { dirty.current = true; }} onSubmitCapture={() => { setTimeout(() => ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(), 60); }}>
        <button type="button" className="sheet-close" aria-label={sheetTexts.close} onClick={requestClose}><X aria-hidden /></button>
        {title && <h2 id={titleId}>{title}</h2>}
        {asking && (
          <div role="alertdialog" aria-label={sheetTexts.discardText} className="at-discard">
            <p>{sheetTexts.discardText}</p>
            <div className="actions">
              <Button variant="dark" onClick={onClose}>{sheetTexts.discard}</Button>
              <button type="button" ref={keepRef} className="at-btn at-btn-line" onClick={() => setAsking(false)}>{sheetTexts.keep}</button>
            </div>
          </div>
        )}
        {children}
      </div>
    </>,
    document.body,
  );
}

export interface WizardStep { title: string; content: ReactNode; /** Czy krok jest poprawnie wypełniony (Dalej działa dopiero wtedy). */ valid: boolean }
export interface WizardTexts { step: (i: number, n: number) => string; next: string; back: string; summary: string; summaryLead: string; saving: string }

/** Okno na środku ekranu z krokami (po 3-4 pola), podsumowaniem na końcu i zapisem po potwierdzeniu. */
export function Wizard({ title, titleId, steps, summary, saveLabel, onSave, onClose, onInvalid, texts }: {
  title: string; titleId: string; steps: WizardStep[]; summary: { label: string; value: string }[]; saveLabel: string;
  onSave: () => void | Promise<void>; onClose: () => void; onInvalid?: () => void; texts: WizardTexts;
}) {
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const n = steps.length + 1; // ostatni krok to podsumowanie
  const last = i === steps.length;
  const heading = last ? texts.summary : steps[i]!.title;
  const focusFirst = (sel: string) => setTimeout(() => body.current?.querySelector<HTMLElement>(sel)?.focus(), 60);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (last) { setBusy(true); try { await onSave(); } finally { setBusy(false); } return; }
    if (!steps[i]!.valid) { onInvalid?.(); focusFirst("[aria-invalid=true]"); return; }
    setI(i + 1); focusFirst("input:not([type=hidden]),select,textarea");
  };
  return (
    <Sheet title={title} titleId={titleId} onClose={onClose}>
      <form onSubmit={go} noValidate>
        <div className="wiz-head">
          <p className="wiz-step" aria-live="polite"><span>{texts.step(i + 1, n)}</span> · <strong>{heading}</strong></p>
          <div className="wiz-progress" role="progressbar" aria-valuemin={1} aria-valuemax={n} aria-valuenow={i + 1} aria-label={texts.step(i + 1, n)}><i style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
        </div>
        <div className="wiz-body" ref={body}>
          {last ? (
            <>
              <p className="hint">{texts.summaryLead}</p>
              <dl className="wiz-sum">{summary.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value || "—"}</dd></div>)}</dl>
            </>
          ) : steps[i]!.content}
        </div>
        <div className="actions wiz-actions">
          {i > 0 && <Button variant="line" onClick={() => setI(i - 1)}>{texts.back}</Button>}
          <Button variant="accent" type="submit" disabled={busy}>{busy ? texts.saving : last ? saveLabel : texts.next}</Button>
        </div>
      </form>
    </Sheet>
  );
}

/** Potwierdzenie działania nieodwracalnego (usunięcie). Fokus startuje na „Anuluj”, Escape zamyka. */
export function ConfirmDialog({ title, text, confirmLabel, cancelLabel, onConfirm, onClose }: { title: string; text: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void | Promise<void>; onClose: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { cancelRef.current?.focus(); }, []);
  return (
    <Sheet title={title} titleId="confirm-h" onClose={onClose}>
      <p className="confirm-text">{text}</p>
      <div className="actions confirm-actions">
        <button type="button" className="at-btn at-btn-danger" onClick={async () => { await onConfirm(); onClose(); }}>{confirmLabel}</button>
        <button type="button" ref={cancelRef} className="at-btn at-btn-line" onClick={onClose}>{cancelLabel}</button>
      </div>
    </Sheet>
  );
}
