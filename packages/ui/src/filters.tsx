import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

/** Okres w roku: miesiące od–do (1–12). */
export interface MonthRange { from: number; to: number }
export type PeriodMode = "month" | "range" | "year";

export interface PeriodTexts { month: string; range: string; year: string; label: string; months: readonly string[]; hintRange: string }

/** Wybór okresu kliknięciem: tryb (miesiąc, zakres, cały rok) i 12 miesięcy jako przyciski. */
export function PeriodPicker({ value, mode, onChange, texts }: { value: MonthRange; mode: PeriodMode; onChange: (v: MonthRange, mode: PeriodMode) => void; texts: PeriodTexts }) {
  const pick = (m: number) => {
    if (mode === "month" || mode === "year") return onChange({ from: m, to: m }, "month");
    // Zakres: pierwsze kliknięcie wybiera początek, drugie koniec (kolejność dowolna).
    if (value.from !== value.to) return onChange({ from: m, to: m }, "range");
    return onChange({ from: Math.min(value.from, m), to: Math.max(value.from, m) }, "range");
  };
  return (
    <div className="period" role="group" aria-label={texts.label}>
      <div className="at-seg period-mode" role="group" aria-label={texts.label}>
        {(["month", "range", "year"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => onChange(k === "year" ? { from: 1, to: 12 } : k === "month" ? { from: value.from, to: value.from } : value, k)}>{texts[k]}</button>
        ))}
      </div>
      <div className="period-months">
        {texts.months.map((name, i) => {
          const m = i + 1;
          const on = m >= value.from && m <= value.to;
          return <button key={m} type="button" className={on ? "on" : undefined} aria-pressed={on} onClick={() => pick(m)}>{name}</button>;
        })}
      </div>
      {mode === "range" && <p className="hint period-hint">{texts.hintRange}</p>}
    </div>
  );
}

export interface FilterTexts { search: string; from: string; to: string; amountMin: string; amountMax: string; clear: string; results: (n: number, all: number) => string; more?: string; date?: string; amount?: string }

/** Pasek filtrów nad tabelą w jednej linii: wyszukiwarka, przycisk „Filtry” (z liczbą aktywnych), licznik wyników i „Wyczyść”.
 *  Daty, kwoty i pola wyboru są w panelu otwieranym przyciskiem, żeby na ekranie było jak najmniej pól naraz. */
export function FilterBar({ search, onSearch, dateFrom, dateTo, onDates, amountMin, amountMax, onAmounts, extra, extraActive = 0, count, total, onClear, texts }: {
  search: string; onSearch: (v: string) => void;
  dateFrom?: string; dateTo?: string; onDates?: (from: string, to: string) => void;
  amountMin?: string; amountMax?: string; onAmounts?: (min: string, max: string) => void;
  extra?: ReactNode; extraActive?: number; count: number; total: number; onClear: () => void; texts: FilterTexts;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const active = [dateFrom, dateTo].some(Boolean) ? 1 : 0;
  const activeAmount = [amountMin, amountMax].some(Boolean) ? 1 : 0;
  const n = active + activeAmount + extraActive;
  const hasPanel = !!(onDates || onAmounts || extra);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div className="filterbar" role="search" ref={root}>
      <label className="fb-search">
        <Search aria-hidden />
        <span className="sr-only">{texts.search}</span>
        <input type="search" value={search} placeholder={texts.search} onChange={(e) => onSearch(e.target.value)} />
      </label>
      {hasPanel && (
        <button type="button" className={`at-btn at-btn-line at-btn-sm fb-toggle${n ? " on" : ""}`} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
          <SlidersHorizontal aria-hidden />{texts.more ?? "Filtry"}{n > 0 && <span className="fb-n" aria-label={`(${n})`}>{n}</span>}
        </button>
      )}
      <span className="fb-count" aria-live="polite">{texts.results(count, total)}</span>
      {(search || n > 0) && <button type="button" className="at-btn at-btn-line at-btn-sm fb-clear" onClick={onClear}><X aria-hidden />{texts.clear}</button>}
      {hasPanel && open && (
        <div className="fb-panel" id={panelId} role="group" aria-label={texts.more ?? "Filtry"}>
          {onDates && (
            <fieldset className="fb-pair"><legend>{texts.date ?? texts.from}</legend>
              <label><span>{texts.from}</span><input type="date" value={dateFrom ?? ""} onChange={(e) => onDates(e.target.value, dateTo ?? "")} /></label>
              <label><span>{texts.to}</span><input type="date" value={dateTo ?? ""} onChange={(e) => onDates(dateFrom ?? "", e.target.value)} /></label>
            </fieldset>
          )}
          {onAmounts && (
            <fieldset className="fb-pair"><legend>{texts.amount ?? texts.amountMin}</legend>
              <label><span>{texts.amountMin}</span><input inputMode="decimal" className="mono" value={amountMin ?? ""} placeholder="0,00" onChange={(e) => onAmounts(e.target.value, amountMax ?? "")} /></label>
              <label><span>{texts.amountMax}</span><input inputMode="decimal" className="mono" value={amountMax ?? ""} placeholder="∞" onChange={(e) => onAmounts(amountMin ?? "", e.target.value)} /></label>
            </fieldset>
          )}
          {extra && <div className="fb-extra">{extra}</div>}
        </div>
      )}
    </div>
  );
}

/** Pole wyboru w pasku filtrów (np. rodzaj dokumentu, stan). */
export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="fb-select"><span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    </label>
  );
}
