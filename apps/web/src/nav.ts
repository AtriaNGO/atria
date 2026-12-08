import { LayoutDashboard, FileText, Scale, Landmark, BookOpen, Briefcase, CalendarClock, Users, ListTree, HeartHandshake, TrendingUp, FileSignature, UserRound, Plane, ScrollText, Mail, FileType, Laptop, Wallet, type LucideIcon } from "lucide-react";
import { t } from "@atria/i18n";

/** Pozycja menu bocznego. Pulpit jest zawsze widoczny (nie można go ukryć w ustawieniach). */
export type NavItem = { to: string; label: string; icon: LucideIcon; locked?: boolean };
/** Grupy menu bocznego dla formy ewidencji. Ukryte pozycje (ustawienia organizacji) filtruje App. */
export const groupsFor = (uepik: boolean): { title: string; items: NavItem[]; collapsed?: boolean }[] => [
  { title: "", items: [{ to: "/", label: t.nav.dashboard, icon: LayoutDashboard, locked: true }, { to: "/terminy", label: t.nav.deadlines, icon: CalendarClock }] },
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

