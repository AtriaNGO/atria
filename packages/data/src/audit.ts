import type { OrganizationId } from "@atria/domain";
import type { Repositories } from "./index";

export type AuditAction = "create" | "update" | "delete" | "event";
export type AuditEntity = "document" | "project" | "application" | "person" | "letter" | "equipment" | "draft" | "organization" | "data";

/** Jeden wpis historii zmian. Zapis jest tylko dopisywany: historii nie można edytować ani usuwać z aplikacji. */
export interface AuditEntry {
  id: string; organizationId: OrganizationId; at: string; actor: string;
  action: AuditAction; entity: AuditEntity; entityId: string; label: string;
  /** Zmienione pola: wartość przed i po (tekstowo). */
  changes?: { field: string; before: string; after: string }[];
}

export interface AuditRepository {
  list(org: OrganizationId): Promise<AuditEntry[]>;
  add(e: AuditEntry): Promise<void>;
}

type Rec = { id: string; organizationId?: string } & Record<string, unknown>;

const show = (v: unknown): string => {
  if (v === undefined || v === null || v === "") return "—";
  if (Array.isArray(v)) return `${v.length} poz.`;
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

/** Różnice pól pierwszego poziomu; zapisy księgowe (entries) porównujemy jako całość. */
export function diff(before: Rec | undefined, after: Rec): { field: string; before: string; after: string }[] {
  if (!before) return [];
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => k !== "id" && k !== "organizationId" && k !== "updatedAt");
  return keys.filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map((k) => ({ field: k, before: show(before[k]), after: show(after[k]) }));
}

/** Czytelna nazwa obiektu do historii. */
export function auditLabel(entity: AuditEntity, x: Rec): string {
  const s = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : "");
  switch (entity) {
    case "document": return [s("number"), s("counterparty")].filter(Boolean).join(" – ");
    case "person": return `${s("firstName")} ${s("lastName")}`.trim();
    case "letter": return [s("number"), s("subject")].filter(Boolean).join(" – ");
    case "equipment": return [s("number"), s("name")].filter(Boolean).join(" – ");
    default: return s("name") || x.id;
  }
}

/** Repozytoria z historią: każdy zapis i każde usunięcie dopisuje wpis do historii zmian tej organizacji. */
export function withAudit(raw: Repositories, audit: AuditRepository, actor: () => string): Repositories {
  const now = () => new Date().toISOString();
  const log = async (org: string, action: AuditAction, entity: AuditEntity, x: Rec, changes?: AuditEntry["changes"]) =>
    audit.add({ id: crypto.randomUUID(), organizationId: org, at: now(), actor: actor(), action, entity, entityId: x.id, label: auditLabel(entity, x), changes });
  const wrap = <T extends Rec>(entity: AuditEntity, repo: { list(org: string): Promise<T[]>; save(x: T): Promise<void>; remove(org: string, id: string): Promise<void> }) => ({
    ...repo,
    save: async (x: T) => {
      const org = x.organizationId!;
      const before = (await repo.list(org)).find((y) => y.id === x.id);
      await repo.save(x);
      if (!before) await log(org, "create", entity, x);
      else { const ch = diff(before, x); if (ch.length) await log(org, "update", entity, x, ch); }
    },
    remove: async (org: string, id: string) => {
      const before = (await repo.list(org)).find((y) => y.id === id);
      await repo.remove(org, id);
      if (before) await log(org, "delete", entity, before);
    },
  });
  const orgs: Repositories["organizations"] = {
    ...raw.organizations,
    save: async (o) => {
      const before = (await raw.organizations.list()).find((x) => x.id === o.id);
      await raw.organizations.save(o);
      if (before) { const ch = diff(before as unknown as Rec, o as unknown as Rec); if (ch.length) await log(o.id, "update", "organization", o as unknown as Rec, ch); }
      else await log(o.id, "create", "organization", o as unknown as Rec);
    },
  };
  return {
    ...raw,
    organizations: orgs,
    documents: { ...wrap("document", raw.documents as never), clear: raw.documents.clear } as unknown as Repositories["documents"],
    projects: wrap("project", raw.projects as never) as unknown as Repositories["projects"],
    applications: wrap("application", raw.applications as never) as unknown as Repositories["applications"],
    people: wrap("person", raw.people as never) as unknown as Repositories["people"],
    letters: wrap("letter", raw.letters as never) as unknown as Repositories["letters"],
    equipment: wrap("equipment", raw.equipment as never) as unknown as Repositories["equipment"],
    drafts: wrap("draft", raw.drafts as never) as unknown as Repositories["drafts"],
  };
}
