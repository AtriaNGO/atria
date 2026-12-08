import Dexie, { type Table } from "dexie";
import type { AuditEntry, AuditRepository } from "./audit";
import type { DocDraft, Equipment, Letter, Person, Application, Document, Organization, OrganizationId, Project } from "@atria/domain";

/** Kontrakty repozytoriów. Każde zapytanie o dane jest ograniczone do organizacji (SaaS-ready). */
export interface DocumentRepository {
  list(org: OrganizationId): Promise<Document[]>;
  save(doc: Document): Promise<void>;
  clear(org: OrganizationId): Promise<void>;
  /** Usuwa dokument tylko w obrębie podanej organizacji. */
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface OrganizationRepository {
  list(): Promise<Organization[]>;
  save(org: Organization): Promise<void>;
  remove(id: OrganizationId): Promise<void>;
}
export interface ProjectRepository {
  list(org: OrganizationId): Promise<Project[]>;
  save(p: Project): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface ApplicationRepository {
  list(org: OrganizationId): Promise<Application[]>;
  save(a: Application): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface PersonRepository {
  list(org: OrganizationId): Promise<Person[]>;
  save(p: Person): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface LetterRepository {
  list(org: OrganizationId): Promise<Letter[]>;
  save(l: Letter): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface DraftRepository {
  list(org: OrganizationId): Promise<DocDraft[]>;
  save(d: DocDraft): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}

export interface EquipmentRepository {
  list(org: OrganizationId): Promise<Equipment[]>;
  save(e: Equipment): Promise<void>;
  remove(org: OrganizationId, id: string): Promise<void>;
}
export interface Repositories { drafts: DraftRepository; equipment: EquipmentRepository; letters: LetterRepository; documents: DocumentRepository; organizations: OrganizationRepository; projects: ProjectRepository; applications: ApplicationRepository; people: PersonRepository }

export interface Session { organizationId: OrganizationId | null; userId: string }

const SESSION_KEY = "atria-session";
/** Sesja lokalna. W SaaS zastąpi ją prawdziwe logowanie (ten sam interfejs). */
export const AuthService = {
  current(): Session {
    return { organizationId: localStorage.getItem(SESSION_KEY), userId: "local" };
  },
  switchOrganization(id: OrganizationId | null) {
    if (id) localStorage.setItem(SESSION_KEY, id); else localStorage.removeItem(SESSION_KEY);
  },
};

class AtriaDb extends Dexie {
  documents!: Table<Document, string>;
  organizations!: Table<Organization, string>;
  projects!: Table<Project, string>;
  applications!: Table<Application, string>;
  people!: Table<Person, string>;
  letters!: Table<Letter, string>;
  equipment!: Table<Equipment, string>;
  drafts!: Table<DocDraft, string>;
  audit!: Table<AuditEntry, string>;
  constructor() {
    super("atria");
    this.version(1).stores({ documents: "id, organizationId, [organizationId+date]" });
    this.version(2).stores({ organizations: "id" });
    this.version(3).stores({ projects: "id, organizationId" });
    this.version(4).stores({ applications: "id, organizationId" });
    this.version(5).stores({ people: "id, organizationId" });
    this.version(6).stores({ letters: "id, organizationId" });
    this.version(7).stores({ equipment: "id, organizationId" });
    this.version(8).stores({ drafts: "id, organizationId" });
    this.version(9).stores({ audit: "id, organizationId, [organizationId+at]" });
  }
}

export function createDexieRepositories(): Repositories {
  return createDexie().repos;
}

/** Repozytoria IndexedDB i dziennik historii zmian (ta sama baza). */
export function createDexie(): { repos: Repositories; audit: AuditRepository } {
  const db = new AtriaDb();
  const audit: AuditRepository = {
    list: (org) => db.audit.where("organizationId").equals(org).reverse().sortBy("at"),
    add: async (e) => { await db.audit.add(e); },
  };
  const repos: Repositories = {
    documents: {
      list: (org) => db.documents.where("organizationId").equals(org).sortBy("date"),
      save: async (doc) => { await db.documents.put(doc); },
      clear: async (org) => { await db.documents.where("organizationId").equals(org).delete(); },
      remove: async (org, id) => { await db.documents.where({ id, organizationId: org }).delete(); },
    },
    projects: {
      list: (org) => db.projects.where("organizationId").equals(org).toArray(),
      save: async (p) => { await db.projects.put(p); },
      remove: async (org, id) => { await db.projects.where({ id, organizationId: org }).delete(); },
    },
    people: {
      list: (org) => db.people.where("organizationId").equals(org).toArray(),
      save: async (p) => { await db.people.put(p); },
      remove: async (org, id) => { await db.people.where({ id, organizationId: org }).delete(); },
    },
    drafts: {
      list: (org) => db.drafts.where("organizationId").equals(org).toArray(),
      save: async (d) => { await db.drafts.put(d); },
      remove: async (org, id) => { await db.drafts.where({ id, organizationId: org }).delete(); },
    },
    equipment: {
      list: (org) => db.equipment.where("organizationId").equals(org).toArray(),
      save: async (e) => { await db.equipment.put(e); },
      remove: async (org, id) => { await db.equipment.where({ id, organizationId: org }).delete(); },
    },
    letters: {
      list: (org) => db.letters.where("organizationId").equals(org).toArray(),
      save: async (l) => { await db.letters.put(l); },
      remove: async (org, id) => { await db.letters.where({ id, organizationId: org }).delete(); },
    },
    applications: {
      list: (org) => db.applications.where("organizationId").equals(org).toArray(),
      save: async (a) => { await db.applications.put(a); },
      remove: async (org, id) => { await db.applications.where({ id, organizationId: org }).delete(); },
    },
    organizations: {
      list: () => db.organizations.toArray(),
      save: async (o) => { await db.organizations.put(o); },
      remove: async (id) => {
        await db.transaction("rw", [db.documents, db.organizations, db.projects, db.applications, db.people, db.letters, db.equipment, db.drafts], async () => {
          await db.drafts.where("organizationId").equals(id).delete();
          await db.equipment.where("organizationId").equals(id).delete();
          await db.letters.where("organizationId").equals(id).delete();
          await db.people.where("organizationId").equals(id).delete();
          await db.applications.where("organizationId").equals(id).delete();
          await db.projects.where("organizationId").equals(id).delete();
          await db.documents.where("organizationId").equals(id).delete();
          await db.organizations.delete(id);
        });
        await db.audit.where("organizationId").equals(id).delete();
      },
    },
  };
  return { repos, audit };
}

export function createMemoryRepositories(): Repositories {
  const docs = new Map<string, Document>();
  const orgs = new Map<string, Organization>();
  const projects = new Map<string, Project>();
  const applications = new Map<string, Application>();
  const people = new Map<string, Person>();
  const letters = new Map<string, Letter>();
  const equipment = new Map<string, Equipment>();
  const drafts = new Map<string, DocDraft>();
  return {
    documents: {
      list: async (org) => [...docs.values()].filter((d) => d.organizationId === org).sort((a, b) => a.date.localeCompare(b.date)),
      save: async (d) => { docs.set(d.id, d); },
      clear: async (org) => { for (const [k, d] of docs) if (d.organizationId === org) docs.delete(k); },
      remove: async (org, id) => { if (docs.get(id)?.organizationId === org) docs.delete(id); },
    },
    projects: {
      list: async (org) => [...projects.values()].filter((p) => p.organizationId === org),
      save: async (p) => { projects.set(p.id, p); },
      remove: async (org, id) => { if (projects.get(id)?.organizationId === org) projects.delete(id); },
    },
    people: {
      list: async (org) => [...people.values()].filter((p) => p.organizationId === org),
      save: async (p) => { people.set(p.id, p); },
      remove: async (org, id) => { if (people.get(id)?.organizationId === org) people.delete(id); },
    },
    drafts: {
      list: async (org) => [...drafts.values()].filter((e) => e.organizationId === org),
      save: async (d) => { drafts.set(d.id, d); },
      remove: async (org, id) => { if (drafts.get(id)?.organizationId === org) drafts.delete(id); },
    },
    equipment: {
      list: async (org) => [...equipment.values()].filter((e) => e.organizationId === org),
      save: async (e) => { equipment.set(e.id, e); },
      remove: async (org, id) => { if (equipment.get(id)?.organizationId === org) equipment.delete(id); },
    },
    letters: {
      list: async (org) => [...letters.values()].filter((l) => l.organizationId === org),
      save: async (l) => { letters.set(l.id, l); },
      remove: async (org, id) => { if (letters.get(id)?.organizationId === org) letters.delete(id); },
    },
    applications: {
      list: async (org) => [...applications.values()].filter((a) => a.organizationId === org),
      save: async (a) => { applications.set(a.id, a); },
      remove: async (org, id) => { if (applications.get(id)?.organizationId === org) applications.delete(id); },
    },
    organizations: {
      list: async () => [...orgs.values()],
      save: async (o) => { orgs.set(o.id, o); },
      remove: async (id) => { orgs.delete(id); for (const [k, x] of drafts) if (x.organizationId === id) drafts.delete(k); for (const [k, x] of letters) if (x.organizationId === id) letters.delete(k); for (const [k, x] of equipment) if (x.organizationId === id) equipment.delete(k); for (const [k, x] of people) if (x.organizationId === id) people.delete(k); for (const [k, a] of applications) if (a.organizationId === id) applications.delete(k); for (const [k, p] of projects) if (p.organizationId === id) projects.delete(k); for (const [k, d] of docs) if (d.organizationId === id) docs.delete(k); },
    },
  };
}

export { seedBundle, seedUepikBundle, type SeedBundle, seedDocuments, seedUepikDocuments, SAMPLE_ORG, SAMPLE_UEPIK_ORG, SAMPLE_VERSION } from "./seed";
export * from "./backup";
export * from "./audit";

/** Dziennik historii w pamięci (testy). */
export function createMemoryAudit(): AuditRepository {
  const all: AuditEntry[] = [];
  return { list: async (org) => all.filter((e) => e.organizationId === org).sort((a, b) => b.at.localeCompare(a.at)), add: async (e) => { all.push(e); } };
}
