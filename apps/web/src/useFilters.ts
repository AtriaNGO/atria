import { useState } from "react";
import { parseMoney } from "@atria/domain";

/** Wspólny stan filtrów tabel: szukaj, daty od–do, kwota od–do i jedno pole wyboru (np. rodzaj). */
export function useFilters() {
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [kind, setKind] = useState("");
  const clear = () => { setSearch(""); setFrom(""); setTo(""); setMin(""); setMax(""); setKind(""); };
  /** Filtruje wiersze: tekst szukany w polach z `text`, data z `date`, kwota z `amount`, rodzaj z `kind`. */
  function apply<T>(rows: T[], get: { text: (r: T) => (string | undefined)[]; date?: (r: T) => string; amount?: (r: T) => number; kind?: (r: T) => string }): T[] {
    const q = search.trim().toLowerCase();
    const lo = parseMoney(min), hi = parseMoney(max);
    return rows.filter((r) =>
      (!q || get.text(r).some((x) => x?.toLowerCase().includes(q))) &&
      (!get.date || ((!from || get.date(r) >= from) && (!to || get.date(r) <= to))) &&
      (!get.amount || ((lo === null || get.amount(r) >= lo) && (hi === null || get.amount(r) <= hi))) &&
      (!get.kind || !kind || get.kind(r) === kind || (kind.endsWith(":") && get.kind(r).startsWith(kind))));
  }
  return { search, setSearch, from, to, setDates: (a: string, b: string) => { setFrom(a); setTo(b); }, min, max, setAmounts: (a: string, b: string) => { setMin(a); setMax(b); }, kind, setKind, clear, apply };
}
