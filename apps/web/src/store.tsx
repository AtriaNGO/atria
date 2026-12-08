import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AuthService, createDexieRepositories, SAMPLE_ORG, seedDocuments, type Repositories } from "@atria/data";
import { closingNumber, isClosingDoc, postOperation, postPayment, postPurchaseInvoice, postReceipt, postSalesInvoice, type Entry, type Document, type Operation, type Organization, type Project } from "@atria/domain";

interface Store {
  loading: boolean;
  orgs: Organization[];
  org: Organization | null;
  docs: Document[];
  projects: Project[];
  addProject(p: Omit<Project, "id" | "organizationId">): Promise<void>;
  removeProject(id: string): Promise<void>;
  createOrg(o: Omit<Organization, "id" | "example">, withSample?: boolean): Promise<void>;
  loadSample(): Promise<void>;
  switchOrg(id: string | null): Promise<void>;
  removeOrg(id: string): Promise<void>;
  updateOrg(patch: Partial<Organization>): Promise<void>;
  addInvoice(i: { kind?: "FZ" | "FS"; counterparty: string; number: string; date: string; amount: number; projectId?: string; lineId?: string }): Promise<void>;
  addManual(i: { number: string; date: string; description: string; entries: Entry[] }): Promise<void>;
  pay(id: string): Promise<void>;
  closeYear(entries: Document["entries"]): Promise<void>;
  reopenYear(): Promise<void>;
  addStatement(i: { date: string; number: string; ops: Operation[] }): Promise<void>;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("brak StoreProvider");
  return s;
};

export function StoreProvider({ children, repos }: { children: ReactNode; repos?: Repositories }) {
  const r = useMemo(() => repos ?? createDexieRepositories(), [repos]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [orgId, setOrgId] = useState<string | null>(() => AuthService.current().organizationId);
  const [docs, setDocs] = useState<Document[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const reloadOrgs = useCallback(async () => setOrgs(await r.organizations.list()), [r]);
  const reloadDocs = useCallback(async (id: string | null) => {
    setDocs(id ? await r.documents.list(id) : []);
    setProjects(id ? await r.projects.list(id) : []);
  }, [r]);

  useEffect(() => {
    (async () => {
      await reloadOrgs();
      await reloadDocs(orgId);
      setLoading(false);
    })();
  }, [reloadOrgs, reloadDocs, orgId]);

  const org = orgs.find((o) => o.id === orgId) ?? null;
  const switchOrg = async (id: string | null) => { AuthService.switchOrganization(id); setOrgId(id); };

  const value: Store = {
    loading, orgs, org, docs, projects,
    async addProject(p) {
      if (!org) return;
      await r.projects.save({ ...p, id: crypto.randomUUID(), organizationId: org.id });
      await reloadDocs(org.id);
    },
    async removeProject(id) {
      if (!org) return;
      await r.projects.remove(id);
      await reloadDocs(org.id);
    },
    async createOrg(o, withSample) {
      const created: Organization = { ...o, id: crypto.randomUUID(), example: false };
      await r.organizations.save(created);
      if (withSample) for (const d of seedDocuments(created.id)) await r.documents.save({ ...d, id: crypto.randomUUID() });
      await reloadOrgs();
      await switchOrg(created.id);
    },
    async loadSample() {
      if (!orgs.some((o) => o.id === SAMPLE_ORG.id)) {
        await r.organizations.save(SAMPLE_ORG);
        for (const d of seedDocuments(SAMPLE_ORG.id)) await r.documents.save(d);
        await reloadOrgs();
      }
      await switchOrg(SAMPLE_ORG.id);
    },
    switchOrg,
    async removeOrg(id) {
      await r.organizations.remove(id);
      await reloadOrgs();
      if (id === orgId) await switchOrg(null);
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
        counterparty: i.counterparty, description: "", amount: i.amount, paid: false, entries: i.kind === "FS" ? postSalesInvoice(i.amount) : postPurchaseInvoice(i.amount),
        projectId: i.projectId || undefined, lineId: i.lineId || undefined,
      });
      await reloadDocs(org.id);
    },
    async addStatement(i) {
      if (!org) return;
      const entries = i.ops.flatMap((o) => postOperation(o));
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: "WB", number: i.number, date: i.date, counterparty: "Bank",
        description: `Wyciąg: ${i.ops.length} operacji`, amount: entries.reduce((x, e) => x + e.amount, 0), paid: true, entries,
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
    async addManual(i) {
      if (!org) return;
      await r.documents.save({
        id: crypto.randomUUID(), organizationId: org.id, kind: "PK", number: i.number, date: i.date, counterparty: "",
        description: i.description, amount: i.entries.reduce((x, e) => x + e.amount, 0), paid: true, entries: i.entries,
      });
      await reloadDocs(org.id);
    },
    async pay(id) {
      const d = docs.find((x) => x.id === id);
      if (!org || !d || d.paid) return;
      await r.documents.save({ ...d, paid: true, entries: d.kind === "FS" ? [...postSalesInvoice(d.amount), ...postReceipt(d.amount)] : [...postPurchaseInvoice(d.amount), ...postPayment(d.amount)] });
      await reloadDocs(org.id);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
