import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@atria/ui";
import { t } from "@atria/i18n";

const QUERY = "(max-width: 640px)";

/** Na telefonie długie listy pokazują po `step` pozycji z przyciskiem „Pokaż kolejne”; na większych ekranach wszystko (tabela przewija się w ramce). */
export function useShowMore<T>(rows: T[], step = 25): { visible: T[]; more: ReactNode } {
  const [mobile, setMobile] = useState(() => typeof matchMedia === "function" && matchMedia(QUERY).matches);
  const [n, setN] = useState(step);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const m = matchMedia(QUERY);
    const on = () => setMobile(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  useEffect(() => setN(step), [rows.length, step]);
  if (!mobile || rows.length <= n) return { visible: rows, more: null };
  const left = rows.length - n;
  return {
    visible: rows.slice(0, n),
    more: <div className="show-more"><Button variant="line" onClick={() => setN(n + step)}>{t.common.showMore(Math.min(step, left), left)}</Button></div>,
  };
}
