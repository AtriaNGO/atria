import Dexie, { type Table } from "dexie";
import type { Document, OrganizationId } from "@atria/domain";

/** Kontrakt repozytorium. Każde zapytanie jest ograniczone do organizacji (SaaS-ready). */
export interface DocumentRepository {
  list(org: OrganizationId): Promise<Document[]>;
  save(doc: Document): Promise<void>;
  clear(org: OrganizationId): Promise<void>;
}

export interface Organization { id: OrganizationId; name: string; example: boolean }

export interface Session { organizationId: OrganizationId; userId: string }

/** Wymienialne: w SaaS zastąpi je prawdziwe logowanie. */
export const AuthService = {
  current(): Session { return { organizationId: SAMPLE_ORG.id, userId: "local" }; },
};

export const SAMPLE_ORG: Organization = { id: "org-przykladowa", name: "Fundacja Przykładowa", example: true };

class AtriaDb extends Dexie {
  documents!: Table<Document, string>;
  constructor() {
    super("atria");
    this.version(1).stores({ documents: "id, organizationId, [organizationId+date]" });
  }
}

export function createDexieRepository(): DocumentRepository {
  const db = new AtriaDb();
  return {
    list: (org) => db.documents.where("organizationId").equals(org).sortBy("date"),
    save: async (doc) => { await db.documents.put(doc); },
    clear: async (org) => { await db.documents.where("organizationId").equals(org).delete(); },
  };
}

export function createMemoryRepository(): DocumentRepository {
  const rows = new Map<string, Document>();
  return {
    list: async (org) => [...rows.values()].filter((d) => d.organizationId === org).sort((a, b) => a.date.localeCompare(b.date)),
    save: async (doc) => { rows.set(doc.id, doc); },
    clear: async (org) => { for (const [k, d] of rows) if (d.organizationId === org) rows.delete(k); },
  };
}

export { seedDocuments } from "./seed";
