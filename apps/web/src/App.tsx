import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useFocusTrap } from "@atria/ui";
import { LayoutDashboard, FileText, Scale, Menu, X, Accessibility, Settings, Landmark, BookOpen, Briefcase, CalendarClock, Users, ListTree, HeartHandshake, TrendingUp, FileSignature, UserRound, Plane, ScrollText, Mail, FileType, Laptop, Wallet } from "lucide-react";
import { A11yPanel, useA11y } from "./a11y";
import { t } from "@atria/i18n";
import { StoreProvider, useStore } from "./store";
import { ErrorBoundary, NotFound } from "./ErrorBoundary";
import { DocumentsPage } from "./pages/Documents";
import { TrialPage } from "./pages/Trial";
import { DashboardPage } from "./pages/Dashboard";
import { OnboardingPage } from "./pages/Onboarding";
import { JournalPage } from "./pages/Journal";
import { StatementPage } from "./pages/Statement";
import { ProjectsPage } from "./pages/Projects";
import { DeadlinesPage } from "./pages/Deadlines";
import { SettlementsPage } from "./pages/Settlements";
import { ChartPage } from "./pages/Chart";
import { DonationsPage } from "./pages/Donations";
import { UepikEntriesPage } from "./pages/UepikEntries";
import { UepikStatementPage } from "./pages/UepikStatement";
import { PeoplePage } from "./pages/People";
import { LettersPage } from "./pages/Letters";
import { DocumentCardPage } from "./pages/DocumentCard";
import { EquipmentPage } from "./pages/Equipment";
import { TemplatesPage } from "./pages/Templates";
import { DelegationsPage } from "./pages/Delegations";
import { AnnualPage } from "./pages/Annual";
import { ApplicationsPage } from "./pages/Applications";
import { ResultPage } from "./pages/Result";
import { SettingsPage } from "./pages/Settings";

const groupsFor = (uepik: boolean) => [
  { title: t.nav.groups.start, items: [{ to: "/", label: t.nav.dashboard, icon: LayoutDashboard }, { to: "/terminy", label: t.nav.deadlines, icon: CalendarClock }] },
  { title: t.nav.groups.grants, items: [{ to: "/projekty", label: t.nav.projects, icon: Briefcase }, { to: "/wnioski", label: t.nav.applications, icon: FileSignature }, ...(uepik ? [] : [{ to: "/darowizny", label: t.nav.donations, icon: HeartHandshake }])] },
  { title: t.nav.groups.people, items: uepik ? [] : [{ to: "/kadry", label: t.nav.people, icon: UserRound }, { to: "/delegacje", label: t.nav.delegations, icon: Plane }] },
  { title: t.nav.groups.org, items: [{ to: "/pisma", label: t.nav.letters, icon: Mail }, { to: "/wzory", label: t.nav.templates, icon: FileType }, { to: "/wyposazenie", label: t.nav.equipment, icon: Laptop }, { to: "/ustawienia", label: t.nav.settings, icon: Settings }] },
  { title: t.nav.groups.books, items: uepik ? [
    { to: "/dokumenty", label: t.nav.uepikEntries, icon: FileText },
    { to: "/zestawienie", label: t.nav.uepikStatement, icon: Scale },
  ] : [
    { to: "/dokumenty", label: t.nav.documents, icon: FileText },
    { to: "/wyciag", label: t.nav.statement, icon: Landmark },
    { to: "/kasa", label: t.nav.cash, icon: Wallet },
    { to: "/dziennik", label: t.nav.journal, icon: BookOpen },
    { to: "/rozrachunki", label: t.nav.settlements, icon: Users },
    { to: "/zois", label: t.nav.trial, icon: Scale },
    { to: "/wynik", label: t.nav.result, icon: TrendingUp },
    { to: "/sprawozdanie", label: t.nav.annual, icon: ScrollText },
    { to: "/plan-kont", label: t.nav.chart, icon: ListTree },
  ] },
];

function Shell() {
  const [open, setOpen] = useState(false);
  const a11y = useA11y();
  const [panel, setPanel] = useState(false);
  const { org, orgs, switchOrg, loading } = useStore();
  const drawerRef = useRef<HTMLElement>(null);
  useFocusTrap(drawerRef, open, () => setOpen(false));
  const loc = useLocation();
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
        <button className="iconbtn" aria-label={t.nav.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}><Menu /></button>
        <Link className="brand" to="/">atria</Link>
        <div className="right">
          {org && (
            <select className="org" aria-label="Organizacja" value={org.id} onChange={(e) => switchOrg(e.target.value)} style={{ border: 0, background: "none" }}>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          )}
          <button className="iconbtn" aria-label="Dostępność" onClick={() => setPanel(true)}><Accessibility /></button>
        </div>
      </header>
      {panel && <A11yPanel api={a11y} onClose={() => setPanel(false)} />}
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <nav className="drawer" ref={drawerRef} id="menu" data-open={open} aria-label="Menu główne" inert={!open}>
        <button className="iconbtn" aria-label={t.nav.close} onClick={() => setOpen(false)}><X /></button>
        {groupsFor(org?.regime === "uepik").filter((g) => g.items.length > 0).map((g) => (
          <div key={g.title}>
            <h2>{g.title}</h2>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end onClick={() => setOpen(false)}><i.icon aria-hidden />{i.label}</NavLink>
            ))}
          </div>
        ))}
      </nav>
      <main id="tresc" tabIndex={-1} ref={mainRef} inert={open}>
        {loading ? <p role="status">{t.errors.loading}</p> : !org ? <OnboardingPage /> : (
        <ErrorBoundary resetKey={loc.pathname}><Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dokumenty" element={org?.regime === "uepik" ? <UepikEntriesPage /> : <DocumentsPage />} />
          <Route path="/wyciag" element={<StatementPage />} />
          <Route path="/kasa" element={<StatementPage cash />} />
          <Route path="/dziennik" element={<JournalPage />} />
          <Route path="/delegacje" element={<DelegationsPage />} />
          <Route path="/dokumenty/:id/opis" element={<DocumentCardPage />} />
          <Route path="/wyposazenie" element={<EquipmentPage />} />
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
        </Routes></ErrorBoundary>)}
      </main>
    </>
  );
}

export function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
