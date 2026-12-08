import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Button, useFocusTrap } from "@atria/ui";
import { OrgSwitcher } from "./OrgSwitcher";
import { LayoutDashboard, FileText, Scale, Menu, X, Accessibility, Settings, Landmark, BookOpen, Briefcase, CalendarClock, Users, ListTree, HeartHandshake, TrendingUp, FileSignature, UserRound, Plane, ScrollText, Mail, FileType, Laptop, Wallet, History } from "lucide-react";
import { A11yPanel, useA11y } from "./a11y";
import { t } from "@atria/i18n";
import { StoreProvider, useStore } from "./store";
import { ErrorBoundary, NotFound } from "./ErrorBoundary";
const DocumentsPage = lazy(() => import("./pages/Documents").then((m) => ({ default: m.DocumentsPage })));
const TrialPage = lazy(() => import("./pages/Trial").then((m) => ({ default: m.TrialPage })));
import { DashboardPage } from "./pages/Dashboard";
import { OnboardingPage } from "./pages/Onboarding";
const JournalPage = lazy(() => import("./pages/Journal").then((m) => ({ default: m.JournalPage })));
const StatementPage = lazy(() => import("./pages/Statement").then((m) => ({ default: m.StatementPage })));
const ProjectsPage = lazy(() => import("./pages/Projects").then((m) => ({ default: m.ProjectsPage })));
const DeadlinesPage = lazy(() => import("./pages/Deadlines").then((m) => ({ default: m.DeadlinesPage })));
const SettlementsPage = lazy(() => import("./pages/Settlements").then((m) => ({ default: m.SettlementsPage })));
const ChartPage = lazy(() => import("./pages/Chart").then((m) => ({ default: m.ChartPage })));
const DonationsPage = lazy(() => import("./pages/Donations").then((m) => ({ default: m.DonationsPage })));
const UepikEntriesPage = lazy(() => import("./pages/UepikEntries").then((m) => ({ default: m.UepikEntriesPage })));
const UepikStatementPage = lazy(() => import("./pages/UepikStatement").then((m) => ({ default: m.UepikStatementPage })));
const PeoplePage = lazy(() => import("./pages/People").then((m) => ({ default: m.PeoplePage })));
const LettersPage = lazy(() => import("./pages/Letters").then((m) => ({ default: m.LettersPage })));
const DocumentCardPage = lazy(() => import("./pages/DocumentCard").then((m) => ({ default: m.DocumentCardPage })));
const EquipmentPage = lazy(() => import("./pages/Equipment").then((m) => ({ default: m.EquipmentPage })));
const AuditLogPage = lazy(() => import("./pages/AuditLog").then((m) => ({ default: m.AuditLogPage })));
const TemplatesPage = lazy(() => import("./pages/Templates").then((m) => ({ default: m.TemplatesPage })));
const DelegationsPage = lazy(() => import("./pages/Delegations").then((m) => ({ default: m.DelegationsPage })));
const AnnualPage = lazy(() => import("./pages/Annual").then((m) => ({ default: m.AnnualPage })));
const ApplicationsPage = lazy(() => import("./pages/Applications").then((m) => ({ default: m.ApplicationsPage })));
const ResultPage = lazy(() => import("./pages/Result").then((m) => ({ default: m.ResultPage })));
const SettingsPage = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsPage })));

type NavItem = { to: string; label: string; icon: typeof Menu };
const groupsFor = (uepik: boolean): { title: string; items: NavItem[]; collapsed?: boolean }[] => [
  { title: "", items: [{ to: "/", label: t.nav.dashboard, icon: LayoutDashboard }, { to: "/terminy", label: t.nav.deadlines, icon: CalendarClock }] },
  { title: t.nav.groups.books, items: uepik ? [
    { to: "/dokumenty", label: t.nav.uepikEntries, icon: FileText },
    { to: "/zestawienie", label: t.nav.uepikStatement, icon: Scale },
  ] : [
    { to: "/dokumenty", label: t.nav.documents, icon: FileText },
    { to: "/wyciag", label: t.nav.statement, icon: Landmark },
    { to: "/kasa", label: t.nav.cash, icon: Wallet },
    { to: "/rozrachunki", label: t.nav.settlements, icon: Users },
  ] },
  ...(uepik ? [] : [{ title: t.nav.groups.reports, collapsed: true, items: [
    { to: "/dziennik", label: t.nav.journal, icon: BookOpen },
    { to: "/zois", label: t.nav.trial, icon: Scale },
    { to: "/wynik", label: t.nav.result, icon: TrendingUp },
    { to: "/sprawozdanie", label: t.nav.annual, icon: ScrollText },
    { to: "/plan-kont", label: t.nav.chart, icon: ListTree },
  ] }]),
  { title: t.nav.groups.grants, items: [{ to: "/projekty", label: t.nav.projects, icon: Briefcase }, { to: "/wnioski", label: t.nav.applications, icon: FileSignature }, { to: "/darowizny", label: t.nav.donations, icon: HeartHandshake }] },
  { title: t.nav.groups.work, items: [
    { to: "/kadry", label: t.nav.people, icon: UserRound }, { to: "/delegacje", label: t.nav.delegations, icon: Plane },
    { to: "/pisma", label: t.nav.letters, icon: Mail }, { to: "/wzory", label: t.nav.templates, icon: FileType }, { to: "/wyposazenie", label: t.nav.equipment, icon: Laptop },
  ] },
];

/** Od 900 px menu jest stałe po lewej (nie chowa się); na węższych ekranach to szuflada. */
function useWide() {
  const q = "(min-width: 900px)";
  const [wide, setWide] = useState(() => typeof matchMedia === "function" && matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q); const on = () => setWide(m.matches); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  return wide;
}

function Shell() {
  const wide = useWide();
  const [openRaw, setOpen] = useState(false);
  const open = openRaw && !wide;
  useEffect(() => { document.documentElement.dataset.drawer = open ? "open" : "closed"; }, [open]);
  const a11y = useA11y();
  const [panel, setPanel] = useState(false);
  const { org, orgs, switchOrg, loadSample, loading, undo, clearUndo } = useStore();
  const [navOpen, setNavOpen] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem("atria-nav-groups") ?? "{}") as Record<string, boolean>);
  const setNavGroup = (title: string, o: boolean) => setNavOpen((cur) => { const next = { ...cur, [title]: o }; localStorage.setItem("atria-nav-groups", JSON.stringify(next)); return next; });
  const samples = ([["full", "org-przykladowa", t.account.sampleFull], ["uepik", "org-przykladowa-uepik", t.account.sampleUepik]] as const)
    .filter(([, sid]) => !orgs.some((o) => o.id === sid)).map(([regime, , label]) => ({ regime, label }));
  useEffect(() => { if (!undo) return; const id = setTimeout(clearUndo, 20000); return () => clearTimeout(id); }, [undo, clearUndo]);
  const drawerRef = useRef<HTMLElement>(null);
  useFocusTrap(drawerRef, open, () => setOpen(false));
  const loc = useLocation();
  useEffect(() => { clearUndo(); }, [loc.pathname]);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    // Fokus przenosimy na treść tylko przy zmianie strony, nie przy pierwszym wejściu (pasek i skip link zostają osiągalne).
    if (lastPath.current !== null && lastPath.current !== loc.pathname) mainRef.current?.focus({ preventScroll: true });
    lastPath.current = loc.pathname;
    const id = setTimeout(() => {
      const h1 = mainRef.current?.querySelector("h1")?.textContent;
      document.title = h1 ? `${h1} – Atria` : "Atria – księgowość dla organizacji pozarządowych";
    }, 50);
    return () => clearTimeout(id);
  }, [loc.pathname]);

  return (
    <>
      <a className="skip" href="#tresc" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>{t.app.skip}</a>
      <div className="demo-banner" role="note" inert={open}>{t.app.demo}</div>
      <header className="topbar" inert={open}>
        <button className="iconbtn menu-btn" aria-label={t.nav.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}><Menu /></button>
        <Link className="brand" to="/" aria-label={t.common.homeLink}><img className="logo-light" src="brand/atria-logo.svg" alt="" width="126" height="40" /><img className="logo-dark" src="brand/atria-logo-na-ciemne.svg" alt="" width="126" height="40" /></Link>
        <div className="right">
          <button className="iconbtn" aria-label={t.common.a11y} title={t.common.a11y} onClick={() => { setOpen(false); setPanel(true); }}><Accessibility /></button>
          {org && <NavLink className="iconbtn" to="/historia" end aria-label={t.audit.title} title={t.audit.title}><History aria-hidden /></NavLink>}
          {org && <NavLink className="iconbtn" to="/ustawienia" end aria-label={t.nav.settings} title={t.nav.settings}><Settings aria-hidden /></NavLink>}
        </div>
      </header>
      {panel && <A11yPanel api={a11y} onClose={() => setPanel(false)} />}
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="body">
      {org && <nav className="drawer" ref={drawerRef} id="menu" data-open={open} aria-label={t.common.mainMenu} inert={!open && !wide}>
        <button className="iconbtn drawer-close" aria-label={t.nav.close} onClick={() => setOpen(false)}><X /></button>
        <div className="navscroll">
        {groupsFor(org.regime === "uepik").filter((g) => g.items.length > 0).map((g, gi) => {
          const here = g.items.some((i) => loc.pathname === i.to);
          const links = g.items.map((i) => <NavLink key={i.to} to={i.to} end onClick={() => setOpen(false)}><i.icon aria-hidden />{i.label}</NavLink>);
          if (!g.title) return <div key={gi} className="navgroup">{links}</div>;
          // Każdą grupę można zwinąć; stan zapamiętujemy. Domyślnie zwinięte są tylko Raporty (chyba że jesteś na ich stronie).
          const isOpen = navOpen[g.title] ?? (!g.collapsed || here);
          return (
            <details key={gi} className="navgroup" open={isOpen} onToggle={(e) => { const o = e.currentTarget.open; if (o !== isOpen) setNavGroup(g.title, o); }}>
              <summary>{g.title}</summary>{links}
            </details>
          );
        })}
        </div>
        <div className="navfoot">
          <OrgSwitcher orgs={orgs} current={org} onSwitch={(id) => { switchOrg(id); setOpen(false); }} onAdd={() => { switchOrg(null); setOpen(false); }} samples={samples} onSample={(r) => { setOpen(false); void loadSample(r); }} />
        </div>
      </nav>}
      <main id="tresc" tabIndex={-1} ref={mainRef} inert={open}>
        {loading ? <p role="status">{t.errors.loading}</p> : !org ? <OnboardingPage /> : (
        <ErrorBoundary resetKey={loc.pathname}><Suspense fallback={<p role="status">{t.errors.loading}</p>}><Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dokumenty" element={org?.regime === "uepik" ? <UepikEntriesPage /> : <DocumentsPage />} />
          <Route path="/wyciag" element={<StatementPage />} />
          <Route path="/kasa" element={<StatementPage cash />} />
          <Route path="/dziennik" element={<JournalPage />} />
          <Route path="/delegacje" element={<DelegationsPage />} />
          <Route path="/dokumenty/:id/opis" element={<DocumentCardPage />} />
          <Route path="/wyposazenie" element={<EquipmentPage />} />
          <Route path="/historia" element={<AuditLogPage />} />
          <Route path="/wzory" element={<TemplatesPage />} />
          <Route path="/pisma" element={<LettersPage />} />
          <Route path="/kadry" element={<PeoplePage />} />
          <Route path="/zestawienie" element={<UepikStatementPage />} />
          <Route path="/wnioski" element={<ApplicationsPage />} />
          <Route path="/sprawozdanie" element={<AnnualPage />} />
          <Route path="/wynik" element={<ResultPage />} />
          <Route path="/zois" element={<TrialPage />} />
          <Route path="/projekty" element={<ProjectsPage />} />
          <Route path="/terminy" element={<DeadlinesPage />} />
          <Route path="/rozrachunki" element={<SettlementsPage />} />
          <Route path="/plan-kont" element={<ChartPage />} />
          <Route path="/darowizny" element={<DonationsPage />} />
          <Route path="/ustawienia" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes></Suspense></ErrorBoundary>)}
      </main>
      </div>
      <div className={undo ? "toast" : "toast sr-only"} role="status">{undo?.text}{undo && <> <Button variant="line" onClick={async () => { await undo.run(); clearUndo(); }}>{t.toast.undo}</Button></>}</div>
    </>
  );
}

export function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
