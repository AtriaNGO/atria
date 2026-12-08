import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { t } from "@atria/i18n";
import { AuthService, createDexie, createMemoryAudit, withAudit, type AuditEntry, type AuditRepository, exportOrganization, importBackup, summarizeBackup, type Backup, type BackupSummary, SAMPLE_ORG, SAMPLE_UEPIK_ORG, SAMPLE_VERSION, seedBundle, seedUepikBundle, type SeedBundle, type Repositories } from "@atria/data";
import { BANK_ACCOUNT, isProjectCost, shiftFunds, type ShiftError, canCreateProject, closingNumber, isClosingDoc, postOperation, postPayment, postPurchaseInvoice, postReceipt, postSalesInvoice, type Entry, type UepikData, type Person, calcPayroll, postContract, postDelegation, type PayrollInput, type Application, type ApplicationStatus, type Document, type Letter, type DocDraft, type Equipment, type Operation, type Organization, type Project } from "@atria/domain";

interface Store {
  /** Historia zmian bieżącej organizacji (od najnowszych). */
  listAudit(): Promise<AuditEntry[]>;
  /** Terminy oznaczone jako zrobione (identyfikatory), zapisane lokalnie dla organizacji. */
  doneDeadlines: string[];
  toggleDeadline(id: string): void;
  undo: { text: string; run: () => Promise<void> } | null;
  clearUndo(): void;
  pushUndo(text: string, run: () => Promise<void>): void;
  loading: boolean;
  orgs: Organization[];
  org: Organization | null;
  docs: Document[];
  projects: Project[];
  applications: Application[];
  people: Person[];
  letters: Letter[];
  equipment: Equipment[];
  drafts: DocDraft[];
  saveDraft(d: Omit<DocDraft, "id" | "organizationId" | "updatedAt"> & { id?: string }): Promise<string>;
  removeDraft(id: string): Promise<void>;
  addEquipment(e: Omit<Equipment, "id" | "organizationId">): Promise<void>;
  writeOffEquipment(id: string, date: string | undefined): Promise<void>;
  removeEquipment(id: string): Promise<void>;
  addLetter(l: Omit<Letter, "id" | "organizationId">): Promise<void>;
  setLetterReplied(id: string, replied: boolean): Promise<void>;
  removeLetter(id: string): Promise<void>;
  addPerson(p: Omit<Person, "id" | "organizationId">): Promise<void>;
  removePerson(id: string): Promise<void>;
  addDelegation(i: { person: Person; number: string; date: string; description: string; total: number }): Promise<void>;
  addBill(i: { person: Person; input: PayrollInput; number: string; date: string; description: string }): Promise<void>;
  addApplication(a: { name: string; funder: string; amount: number; status: ApplicationStatus; resultDate?: string }): Promise<void>;
  setApplicationStatus(id: string, status: ApplicationStatus): Promise<void>;
  removeApplication(id: string): Promise<void>;
  createProjectFromApplication(id: string): Promise<string | null>;
  addProject(p: Omit<Project, "id" | "organizationId">): Promise<void>;
  removeProject(id: string): Promise<void>;
  shiftProjectFunds(id: string, fromId: string, toId: string, amount: number): Promise<ShiftError | null>;
  updateProject(id: string, patch: Partial<Omit<Project, "id" | "organizationId">>): Promise<void>;
  createOrg(o: Omit<Organization, "id" | "example">, withSample?: boolean): Promise<void>;
  loadSample(regime?: "full" | "uepik"): Promise<void>;
  switchOrg(id: string | null): Promise<void>;
  removeOrg(id: string): Promise<void>;
  exportBackup(): Promise<Backup>;
  previewBackup(b: Backup): Promise<BackupSummary>;
  restoreBackup(b: Backup): Promise<void>;
  updateOrg(patch: Partial<Organization>): Promise<void>;
  addInvoice(i: { kind?: "FZ" | "FS"; counterparty: string; number: string; date: string; amount: number; dueDate?: string; projectId?: string; lineId?: string }): Promise<void>;
  addUepikEntry(i: { number: string; date: string; counterparty: string; description: string; amount: number; uepik: UepikData }): Promise<void>;
  addManual(i: { number: string; date: string; description: string; entries: Entry[]; kind?: "PK" | "BO" }): Promise<void>;
  pay(id: string): Promise<void>;
  /** Cofa oznaczenie zapłaty (zostaje samo księgowanie faktury). */
  unpay(id: string): Promise<void>;
  removeDocument(id: string): Promise<Document | null>;
  /** Zapisuje poprawiony dokument (zmiana trafia do historii z polami przed i po). */
  updateDocument(d: Document): Promise<void>;
  restoreDocument(d: Document): Promise<void>;
  closeYear(entries: Document["entries"]): Promise<void>;
  reopenYear(): Promise<void>;
  addStatement(i: { date: string; number: string; ops: Operation[]; cash?: boolean }): Promise<void>;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("brak StoreProvider");
  return s;
};

/** Przykład: terminy roczne za poprzedni rok (PIT-4R, sprawozdanie, zatwierdzenie) i terminy zakończonego
 *  projektu „Wakacje w ruchu” są już załatwione. */
function markSampleDone(orgId: string) {
  const key = `atria-done-${orgId}`;
  // W ewidencji uproszczonej zapłaty ZUS i PIT nie mają dekretów, więc w przykładzie oznaczamy je wprost.
  const pastDone = ["pit4r", "pit11", "report", "approve", "kas", "rep-demo-proj3", "ret-demo-proj3", "rep-demo-proj8", "ret-demo-proj8", ...["06", "09", "10"].flatMap((m) => [`zus-2026-${m}`, `pit-2026-${m}`])];
  localStorage.setItem(key, JSON.stringify([...new Set([...(JSON.parse(localStorage.getItem(key) ?? "[]") as string[]), ...pastDone])]));
}

export function StoreProvider({ children, repos }: { children: ReactNode; repos?: Repositories }) {
  // Surowe repozytoria (dane przykładowe, kopia) i repozytoria z historią zmian (każda czynność użytkownika).
  const base = useMemo<{ raw: Repositories; audit: AuditRepository }>(() => (repos ? { raw: repos, audit: createMemoryAudit() } : (() => { const d = createDexie(); return { raw: d.repos, audit: d.audit }; })()), [repos]);
  const r = useMemo(() => withAudit(base.raw, base.audit, () => t.audit.actorLocal), [base]);
  const logEvent = useCallback((org: string, label: string) => base.audit.add({ id: crypto.randomUUID(), organizationId: org, at: new Date().toISOString(), actor: t.audit.actorLocal, action: "event", entity: "data", entityId: org, label }), [base]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [orgId, setOrgId] = useState<string | null>(() => AuthService.current().organizationId);
  const [docs, setDocs] = useState<Document[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [undo, setUndo] = useState<{ text: string; run: () => Promise<void> } | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [drafts, setDrafts] = useState<DocDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [doneDeadlines, setDone] = useState<string[]>([]);
  useEffect(() => { setDone(orgId ? JSON.parse(localStorage.getItem(`atria-done-${orgId}`) ?? "[]") as string[] : []); }, [orgId]);
  const toggleDeadline = useCallback((id: string) => {
    if (!orgId) return;
    setDone((cur) => { const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; localStorage.setItem(`atria-done-${orgId}`, JSON.stringify(next)); return next; });
  }, [orgId]);

  const reloadOrgs = useCallback(async () => setOrgs(await r.organizations.list()), [r]);
  const reloadDocs = useCallback(async (id: string | null) => {
    setDocs(id ? await r.documents.list(id) : []);
    setProjects(id ? await r.projects.list(id) : []);
    setApplications(id ? await r.applications.list(id) : []);
    setPeople(id ? await r.people.list(id) : []);
    setLetters(id ? await r.letters.list(id) : []);
    setEquipment(id ? await r.equipment.list(id) : []);
    setDrafts(id ? await r.drafts.list(id) : []);
  }, [r]);

  useEffect(() => {
    (async () => {
      // Przykłady zapisane w starszej wersji danych uzupełniamy automatycznie (bez duplikatów, te same identyfikatory).
      for (const o of await r.organizations.list()) {
        const regime = o.id === SAMPLE_ORG.id ? "full" : o.id === SAMPLE_UEPIK_ORG.id ? "uepik" : null;
        if (!regime || !o.example || (o.sampleVersion ?? 1) >= SAMPLE_VERSION) continue;
        await refreshSample(o.id, regime);
        await r.organizations.save({ ...o, sampleVersion: SAMPLE_VERSION });
        markSampleDone(o.id);
        if (o.id === orgId) setDone(JSON.parse(localStorage.getItem(`atria-done-${o.id}`) ?? "[]") as string[]);
      }
      await reloadOrgs();
      await reloadDocs(orgId);
      setLoading(false);
    })();
  }, [reloadOrgs, reloadDocs, orgId]);

  const org = orgs.find((o) => o.id === orgId) ?? null;
  const switchOrg = async (id: string | null) => { AuthService.switchOrganization(id); setOrgId(id); };

  const saveBundle = async (b: SeedBundle) => {
    const raw = base.raw;
    for (const d of b.documents) await raw.documents.save(d);
    for (const x of b.projects) await raw.projects.save(x);
    for (const x of b.applications) await raw.applications.save(x);
    for (const x of b.people) await raw.people.save(x);
    for (const x of b.letters) await raw.letters.save(x);
    for (const x of b.equipment) await raw.equipment.save(x);
    for (const x of b.drafts) await raw.drafts.save(x);
    const org = b.documents[0]?.organizationId ?? b.projects[0]?.organizationId;
    if (org) await logEvent(org, t.audit.sampleLoaded(b.documents.length));
  };
  /** Nowa wersja danych przykładowych: dopisz brakujące i usuń dokumenty przykładowe, których już nie ma (tylko identyfikatory „demo-”). */
  const refreshSample = async (orgId: string, regime: "full" | "uepik") => {
    const b = (regime === "uepik" ? seedUepikBundle : seedBundle)(orgId);
    const keep = new Set(b.documents.map((d) => d.id));
    for (const d of await base.raw.documents.list(orgId)) if (d.id.startsWith("demo-") && !keep.has(d.id)) await base.raw.documents.remove(orgId, d.id);
    const prune = async <T extends { id: string }>(repo: { list(o: string): Promise<T[]>; remove(o: string, id: string): Promise<void> }, now: T[]) => {
      const ids = new Set(now.map((x) => x.id));
      for (const x of await repo.list(orgId)) if (x.id.startsWith("demo-") && !ids.has(x.id)) await repo.remove(orgId, x.id);
    };
    await prune(base.raw.projects, b.projects); await prune(base.raw.applications, b.applications); await prune(base.raw.people, b.people);
    await prune(base.raw.letters, b.letters); await prune(base.raw.equipment, b.equipment); await prune(base.raw.drafts, b.drafts);
    await saveBundle(b);
  };
  const value: Store = {
    undo,
    clearUndo: () => setUndo(null),
    pushUndo: (text, run) => setUndo({ text, run }),
    loading, orgs, org, docs, projects, applications, people, letters, equipment, drafts,
    async saveDraft(d) {
      if (!org) return "";
      const id = d.id ?? crypto.randomUUID();
      await r.drafts.save({ ...d, id, organizationId: org.id, updatedAt: new Date().toISOString() });
      await reloadDocs(org.id);
      return id;
    },
    async removeDraft(id) {
      if (!org) return;
      const gone = drafts.find((x) => x.id === id);
      await r.drafts.remove(org.id, id);
      await reloadDocs(org.id);
      if (gone) setUndo({ text: t.toast.removedItem(gone.name), run: async () => { await r.drafts.save(gone); await reloadDocs(org.id); } });
    },
    async addEquipment(e) {
      if (!org) return;
      await r.equipment.save({ ...e, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async writeOffEquipment(id, date) {
      const e = equipment.find((x) => x.id === id);
      if (!org || !e) return;
      await r.equipment.save({ ...e, writtenOff: date });
      await reloadDocs(org.id);
    },
    async removeEquipment(id) {
      if (!org) return;
      const gone = equipment.find((x) => x.id === id);
      await r.equipment.remove(org.id, id);
      await reloadDocs(org.id);
      if (gone) setUndo({ text: t.toast.removedItem(gone.name), run: async () => { await r.equipment.save(gone); await reloadDocs(org.id); } });
    },
    async addLetter(l) {
      if (!org) return;
      await r.letters.save({ ...l, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async setLetterReplied(id, replied) {
      const l = letters.find((x) => x.id === id);
      if (!org || !l) return;
      await r.letters.save({ ...l, replied });
      await reloadDocs(org.id);
    },
    async removeLetter(id) {
      if (!org) return;
      const gone = letters.find((x) => x.id === id);
      await r.letters.remove(org.id, id);
      await reloadDocs(org.id);
      if (gone) setUndo({ text: t.toast.removedItem(gone.subject), run: async () => { await r.letters.save(gone); await reloadDocs(org.id); } });
    },
    async addPerson(p) {
      if (!org) return;
      await r.people.save({ ...p, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async removePerson(id) {
      if (!org) return;
      const gone = people.find((x) => x.id === id);
      await r.people.remove(org.id, id);
      await reloadDocs(org.id);
      if (gone) setUndo({ text: t.toast.removedItem(`${gone.firstName} ${gone.lastName}`), run: async () => { await r.people.save(gone); await reloadDocs(org.id); } });
    },
    async addDelegation({ person, number, date, description, total }) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: "PK", number, date, counterparty: `${person.firstName} ${person.lastName}`,
        // UEPiK: bez dekretów, wpis kosztu do zestawienia (kol. 11).
        description, amount: total, ...(org.regime === "uepik" ? { paid: true, entries: [], uepik: { cost: "deductible" as const } } : { paid: false, delegation: true, entries: postDelegation(total) }),
      });
      await reloadDocs(org.id);
    },
    async addBill({ person, input, number, date, description }) {
      if (!org) return;
      const c = calcPayroll(input);
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: "UZ", number, date, counterparty: `${person.firstName} ${person.lastName}`,
        description, amount: c.gross, ...(org.regime === "uepik" ? { paid: true, entries: [], uepik: { cost: "deductible" as const } } : { paid: false, entries: postContract(c, false) }),
        payroll: { personId: person.id, gross: c.gross, employeeZus: c.employeeZus, pit: c.pit, employerZus: c.employerZus, net: c.net },
      });
      await reloadDocs(org.id);
    },
    async addApplication(a) {
      if (!org) return;
      await r.applications.save({ ...a, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async setApplicationStatus(id, status) {
      const a = applications.find((x) => x.id === id);
      if (!org || !a) return;
      await r.applications.save({ ...a, status });
      await reloadDocs(org.id);
    },
    async removeApplication(id) {
      if (!org) return;
      const gone = applications.find((x) => x.id === id);
      await r.applications.remove(org.id, id);
      await reloadDocs(org.id);
      if (gone) setUndo({ text: t.toast.removedItem(gone.name), run: async () => { await r.applications.save(gone); await reloadDocs(org.id); } });
    },
    async createProjectFromApplication(id) {
      const a = applications.find((x) => x.id === id);
      if (!org || !a || !canCreateProject(a)) return null;
      const projectId = crypto.randomUUID();
      await r.projects.save({
        id: projectId, organizationId: org.id, name: a.name, funder: a.funder, grant: a.amount, start: "", end: "",
        shiftPercent: 10, shiftMode: "change", lines: [{ id: crypto.randomUUID(), name: "Koszty zgodnie z wnioskiem", plan: a.amount }],
      });
      await r.applications.save({ ...a, projectId });
      await reloadDocs(org.id);
      return projectId;
    },
    async addProject(p) {
      if (!org) return;
      await r.projects.save({ ...p, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async shiftProjectFunds(id, fromId, toId, amount) {
      const p = projects.find((x) => x.id === id);
      if (!org || !p) return "amount";
      const spent: Record<string, number> = {};
      for (const d of docs) if (d.projectId === id && d.lineId && isProjectCost(d)) spent[d.lineId] = (spent[d.lineId] ?? 0) + d.amount;
      const res = shiftFunds(p.lines, fromId, toId, amount, p.shiftPercent, p.shiftMode, spent);
      if ("error" in res) return res.error;
      await r.projects.save({ ...p, lines: res.lines });
      await reloadDocs(org.id);
      return null;
    },
    async updateProject(id, patch) {
      const p = projects.find((x) => x.id === id);
      if (!org || !p) return;
      await r.projects.save({ ...p, ...patch });
      await reloadDocs(org.id);
    },
    async removeProject(id) {
      if (!org) return;
      const project = projects.find((x) => x.id === id);
      const oldDocs = (await r.documents.list(org.id)).filter((d) => d.projectId === id);
      const oldApps = (await r.applications.list(org.id)).filter((a) => a.projectId === id);
      // Dokumenty i wnioski zostają, ale tracą powiązanie z usuniętym projektem.
      for (const d of oldDocs) await r.documents.save({ ...d, projectId: undefined, lineId: undefined });
      for (const a of oldApps) await r.applications.save({ ...a, projectId: undefined });
      await r.projects.remove(org.id, id);
      await reloadDocs(org.id);
      if (project) setUndo({ text: t.toast.removedItem(project.name), run: async () => { await r.projects.save(project); for (const d of oldDocs) await r.documents.save(d); for (const a of oldApps) await r.applications.save(a); await reloadDocs(org.id); } });
    },
    async createOrg(o, withSample) {
      const created: Organization = { ...o, id: crypto.randomUUID(), example: false };
      await r.organizations.save(created);
      if (withSample) await saveBundle((created.regime === "uepik" ? seedUepikBundle : seedBundle)(created.id, crypto.randomUUID().slice(0, 8)));
      await reloadOrgs();
      await switchOrg(created.id);
    },
    async loadSample(regime = "full") {
      const sample = regime === "uepik" ? SAMPLE_UEPIK_ORG : SAMPLE_ORG;
      const existing = orgs.find((o) => o.id === sample.id);
      if (existing && (existing.sampleVersion ?? 1) < SAMPLE_VERSION) {
        // Starsza wersja danych przykładowych: uzupełnij (te same identyfikatory, bez duplikatów) i zapisz wersję.
        await refreshSample(sample.id, regime);
        await r.organizations.save({ ...existing, sampleVersion: SAMPLE_VERSION });
        await reloadOrgs();
      }
      markSampleDone(sample.id);
      if (orgId === sample.id) setDone(JSON.parse(localStorage.getItem(`atria-done-${sample.id}`) ?? "[]") as string[]);
      if (!orgs.some((o) => o.id === sample.id)) {
        await r.organizations.save(sample);
        await saveBundle((regime === "uepik" ? seedUepikBundle : seedBundle)(sample.id));
        await reloadOrgs();
      }
      await switchOrg(sample.id);
    },
    switchOrg,
    listAudit: async () => (orgId ? base.audit.list(orgId) : []),
    doneDeadlines,
    toggleDeadline,
    async removeOrg(id) {
      await r.organizations.remove(id);
      await reloadOrgs();
      if (id === orgId) await switchOrg(null);
    },
    async exportBackup() {
      if (!org) throw new Error("no-org");
      return exportOrganization(r, org.id);
    },
    previewBackup: (b) => summarizeBackup(r, b),
    async restoreBackup(b) {
      const created = await importBackup(base.raw, b);
      await logEvent(created.id, t.audit.backupRestored(b.documents.length));
      await reloadOrgs();
      await switchOrg(created.id);
    },
    async updateOrg(patch) {
      if (!org) return;
      await r.organizations.save({ ...org, ...patch });
      await reloadOrgs();
    },
    async addInvoice(i) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: i.kind ?? "FZ", number: i.number, date: i.date,
        counterparty: i.counterparty, description: "", amount: i.amount, paid: false, dueDate: i.dueDate || undefined, entries: i.kind === "FS" ? postSalesInvoice(i.amount) : postPurchaseInvoice(i.amount),
        projectId: i.projectId || undefined, lineId: i.lineId || undefined,
      });
      await reloadDocs(org.id);
    },
    async addStatement(i) {
      if (!org) return;
      const entries = i.ops.flatMap((o) => postOperation(o, i.cash));
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: i.cash ? "RK" : "WB", number: i.number, date: i.date, counterparty: i.cash ? "Kasa" : "Bank",
        description: `${i.cash ? "Raport kasowy" : "Wyciąg"}: ${i.ops.length} operacji`, amount: entries.reduce((x, e) => x + e.amount, 0), paid: true, entries,
      });
      await reloadDocs(org.id);
    },
    async closeYear(entries) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: "PK", number: closingNumber(org.fiscalYear), date: `${org.fiscalYear}-12-31`,
        counterparty: "", description: "Zamknięcie roku obrotowego", amount: entries.reduce((x, e) => x + e.amount, 0), paid: true, entries,
      });
      await reloadDocs(org.id);
    },
    async reopenYear() {
      if (!org) return;
      for (const d of docs.filter(isClosingDoc)) await r.documents.remove(org.id, d.id);
      await reloadDocs(org.id);
    },
    async addUepikEntry(i) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: i.uepik.revenue ? "FS" : "FZ", number: i.number, date: i.date,
        counterparty: i.counterparty, description: i.description, amount: i.amount, paid: true, entries: [], uepik: i.uepik,
      });
      await reloadDocs(org.id);
    },
    async addManual(i) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: i.kind ?? "PK", number: i.number, date: i.date, counterparty: "",
        description: i.description, amount: i.entries.reduce((x, e) => x + e.amount, 0), paid: true, entries: i.entries,
      });
      await reloadDocs(org.id);
    },
    async unpay(id) {
      if (!org) return;
      // Świeży odczyt: przycisk „Cofnij” działa na wartości sprzed zapłaty.
      const d = (await r.documents.list(org.id)).find((x) => x.id === id);
      if (!d || !d.paid) return;
      if (d.delegation) { await r.documents.save({ ...d, paid: false, entries: d.entries.filter((e) => e.debit !== "234") }); await reloadDocs(org.id); return; }
      if (d.kind === "UZ" && d.payroll) { await r.documents.save({ ...d, paid: false, entries: postContract({ gross: d.payroll.gross, employeeZus: d.payroll.employeeZus, pit: d.payroll.pit, employerZus: d.payroll.employerZus }, false) }); await reloadDocs(org.id); return; }
      await r.documents.save({ ...d, paid: false, entries: d.kind === "FS" ? postSalesInvoice(d.amount) : postPurchaseInvoice(d.amount) });
      await reloadDocs(org.id);
    },
    async updateDocument(d) {
      if (!org) return;
      await r.documents.save({ ...d, organizationId: org.id });
      await reloadDocs(org.id);
    },
    async removeDocument(id) {
      const d = docs.find((x) => x.id === id);
      if (!org || !d) return null;
      await r.documents.remove(org.id, id);
      await reloadDocs(org.id);
      return d;
    },
    async restoreDocument(d) {
      if (!org) return;
      await r.documents.save({ ...d, organizationId: org.id });
      await reloadDocs(org.id);
    },
    async pay(id) {
      const d = docs.find((x) => x.id === id);
      if (!org || !d || d.paid) return;
      if (d.delegation) { await r.documents.save({ ...d, paid: true, entries: [...d.entries, { debit: "234", credit: BANK_ACCOUNT, amount: d.amount }] }); await reloadDocs(org.id); return; }
      if (d.kind === "UZ" && d.payroll) { await r.documents.save({ ...d, paid: true, entries: postContract({ gross: d.payroll.gross, employeeZus: d.payroll.employeeZus, pit: d.payroll.pit, employerZus: d.payroll.employerZus }, true) }); await reloadDocs(org.id); return; }
      await r.documents.save({ ...d, paid: true, entries: d.kind === "FS" ? [...postSalesInvoice(d.amount), ...postReceipt(d.amount)] : [...postPurchaseInvoice(d.amount), ...postPayment(d.amount)] });
      await reloadDocs(org.id);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
