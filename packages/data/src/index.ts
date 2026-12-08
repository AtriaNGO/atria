import Dexie, { type Table } from "dexie";
import type { Document, Organization, OrganizationId, Project } from "@atria/domain";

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
  remove(id: string): Promise<void>;
}
export interface Repositories { documents: DocumentRepository; organizations: OrganizationRepository; projects: ProjectRepository }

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
  constructor() {
    super("atria");
    this.version(1).stores({ documents: "id, organizationId, [organizationId+date]" });
    this.version(2).stores({ organizations: "id" });
    this.version(3).stores({ projects: "id, organizationId" });
  }
}

export function createDexieRepositories(): Repositories {
  const db = new AtriaDb();
  return {
    documents: {
      list: (org) => db.documents.where("organizationId").equals(org).sortBy("date"),
      save: async (doc) => { await db.documents.put(doc); },
      clear: async (org) => { await db.documents.where("organizationId").equals(org).delete(); },
      remove: async (org, id) => { await db.documents.where({ id, organizationId: org }).delete(); },
    },
    projects: {
      list: (org) => db.projects.where("organizationId").equals(org).toArray(),
      save: async (p) => { await db.projects.put(p); },
      remove: async (id) => { await db.projects.delete(id); },
    },
    organizations: {
      list: () => db.organizations.toArray(),
      save: async (o) => { await db.organizations.put(o); },
      remove: async (id) => {
        await db.transaction("rw", db.documents, db.organizations, db.projects, async () => {
          await db.projects.where("organizationId").equals(id).delete();
          await db.documents.where("organizationId").equals(id).delete();
          await db.organizations.delete(id);
        });
      },
    },
  };
}

export function createMemoryRepositories(): Repositories {
  const docs = new Map<string, Document>();
  const orgs = new Map<string, Organization>();
  const projects = new Map<string, Project>();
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
      remove: async (id) => { projects.delete(id); },
    },
    organizations: {
      list: async () => [...orgs.values()],
      save: async (o) => { orgs.set(o.id, o); },
      remove: async (id) => { orgs.delete(id); for (const [k, p] of projects) if (p.organizationId === id) projects.delete(k); for (const [k, d] of docs) if (d.organizationId === id) docs.delete(k); },
    },
  };
}

export { seedDocuments, SAMPLE_ORG } from "./seed";
