import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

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

export interface FilterTexts { search: string; from: string; to: string; amountMin: string; amountMax: string; clear: string; results: (n: number, all: number) => string }

/** Pasek filtrów nad tabelą: wyszukiwarka, daty, kwota, dodatkowe pola (np. rodzaj) i licznik wyników. */
export function FilterBar({ search, onSearch, dateFrom, dateTo, onDates, amountMin, amountMax, onAmounts, extra, count, total, onClear, texts }: {
  search: string; onSearch: (v: string) => void;
  dateFrom?: string; dateTo?: string; onDates?: (from: string, to: string) => void;
  amountMin?: string; amountMax?: string; onAmounts?: (min: string, max: string) => void;
  extra?: ReactNode; count: number; total: number; onClear: () => void; texts: FilterTexts;
}) {
  const active = search || dateFrom || dateTo || amountMin || amountMax || count !== total;
  return (
    <div className="filterbar" role="search">
      <label className="fb-search">
        <Search aria-hidden />
        <span className="sr-only">{texts.search}</span>
        <input type="search" value={search} placeholder={texts.search} onChange={(e) => onSearch(e.target.value)} />
      </label>
      {onDates && (
        <div className="fb-pair">
          <label><span>{texts.from}</span><input type="date" value={dateFrom ?? ""} onChange={(e) => onDates(e.target.value, dateTo ?? "")} /></label>
          <label><span>{texts.to}</span><input type="date" value={dateTo ?? ""} onChange={(e) => onDates(dateFrom ?? "", e.target.value)} /></label>
        </div>
      )}
      {onAmounts && (
        <div className="fb-pair">
          <label><span>{texts.amountMin}</span><input inputMode="decimal" className="mono" value={amountMin ?? ""} placeholder="0,00" onChange={(e) => onAmounts(e.target.value, amountMax ?? "")} /></label>
          <label><span>{texts.amountMax}</span><input inputMode="decimal" className="mono" value={amountMax ?? ""} placeholder="∞" onChange={(e) => onAmounts(amountMin ?? "", e.target.value)} /></label>
        </div>
      )}
      {extra}
      <span className="fb-count" aria-live="polite">{texts.results(count, total)}</span>
      {active && <button type="button" className="at-btn at-btn-line at-btn-sm fb-clear" onClick={onClear}><X aria-hidden />{texts.clear}</button>}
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
