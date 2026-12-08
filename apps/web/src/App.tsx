import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { LayoutDashboard, FileText, Scale, Menu, X, Moon, Sun } from "lucide-react";
import { t } from "@atria/i18n";
import { StoreProvider, useStore } from "./store";
import { DocumentsPage } from "./pages/Documents";
import { TrialPage } from "./pages/Trial";
import { DashboardPage } from "./pages/Dashboard";

const GROUPS = [
  { title: t.nav.groups.start, items: [{ to: "/", label: t.nav.dashboard, icon: LayoutDashboard }] },
  { title: t.nav.groups.books, items: [
    { to: "/dokumenty", label: t.nav.documents, icon: FileText },
    { to: "/zois", label: t.nav.trial, icon: Scale },
  ] },
];

function Shell() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => (localStorage.getItem("atria-theme") as "light" | "dark") ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const { orgName } = useStore();
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("atria-theme", theme); }, [theme]);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);

  return (
    <>
      <a className="skip" href="#tresc">{t.app.skip}</a>
      <div className="demo-banner" role="note">{t.app.demo}</div>
      <header className="topbar">
        <button className="iconbtn" aria-label={t.nav.menu} aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button>
        <Link className="brand" to="/">atria</Link>
        <div className="right">
          <span className="org">{orgName}</span>
          <button className="iconbtn" aria-label={t.nav.theme} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <nav className="drawer" data-open={open} aria-label="Menu główne" inert={!open}>
        <button className="iconbtn" aria-label={t.nav.close} onClick={() => setOpen(false)}><X /></button>
        {GROUPS.map((g) => (
          <div key={g.title}>
            <h2>{g.title}</h2>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end onClick={() => setOpen(false)}><i.icon aria-hidden />{i.label}</NavLink>
            ))}
          </div>
        ))}
      </nav>
      <main id="tresc" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dokumenty" element={<DocumentsPage />} />
          <Route path="/zois" element={<TrialPage />} />
        </Routes>
      </main>
    </>
  );
}

export function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
