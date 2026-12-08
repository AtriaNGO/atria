import type { DocDraft, Equipment, Letter, Application, Document, Organization, Person, Project } from "@atria/domain";
import type { Repositories } from "./index";

/** Kopia zapasowa jednej organizacji. Plik jest czytelny i niezależny od przeglądarki. */
export interface Backup {
  format: "atria-backup";
  version: 1;
  exportedAt: string;
  organization: Organization;
  documents: Document[];
  projects: Project[];
  applications: Application[];
  people: Person[];
  /** Dodane po wersji 1 pliku; brak pola oznacza pustą listę. */
  letters?: Letter[];
  equipment?: Equipment[];
  drafts?: DocDraft[];
}

export interface BackupSummary { equipment: number; drafts: number; letters: number; name: string; documents: number; projects: number; applications: number; people: number; exportedAt: string; exists: boolean }

export async function exportOrganization(repos: Repositories, orgId: string): Promise<Backup> {
  const organization = (await repos.organizations.list()).find((o) => o.id === orgId);
  if (!organization) throw new Error("organization-not-found");
  const [documents, projects, applications, people, letters, equipment, drafts] = await Promise.all([
    repos.documents.list(orgId), repos.projects.list(orgId), repos.applications.list(orgId), repos.people.list(orgId), repos.letters.list(orgId), repos.equipment.list(orgId), repos.drafts.list(orgId),
  ]);
  return { format: "atria-backup", version: 1, exportedAt: new Date().toISOString(), organization, documents, projects, applications, people, letters, equipment, drafts };
}

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);
const MAX_CHARS = 25_000_000;
const MAX_RECORDS = 50_000;
const str = (x: unknown) => typeof x === "string";
const num = (x: unknown) => typeof x === "number" && Number.isFinite(x);
const rec = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const entriesOk = (v: unknown) => isArr(v) && v.every((e) => rec(e) && str(e.debit) && str(e.credit) && num(e.amount));

/** Minimalna kontrola kształtu rekordów, żeby uszkodzony plik nie wywracał aplikacji po wczytaniu. */
const SHAPE: Record<string, (x: Record<string, unknown>) => boolean> = {
  documents: (x) => str(x.kind) && str(x.number) && str(x.date) && num(x.amount) && typeof x.paid === "boolean" && entriesOk(x.entries),
  projects: (x) => str(x.name),
  applications: (x) => str(x.name),
  people: (x) => str(x.firstName) && str(x.lastName) && str(x.birthDate),
  letters: (x) => str(x.number) && str(x.date),
  equipment: (x) => str(x.number) && str(x.name),
  drafts: (x) => str(x.template) && str(x.body),
};

/** Sprawdza strukturę pliku. Zwraca kopię albo kod błędu (tekst do i18n po stronie UI). */
export function parseBackup(text: string): { ok: true; backup: Backup } | { ok: false; error: "json" | "format" | "version" | "content" } {
  let raw: unknown;
  if (text.length > MAX_CHARS) return { ok: false, error: "content" };
  try { raw = JSON.parse(text); } catch { return { ok: false, error: "json" }; }
  if (!raw || typeof raw !== "object") return { ok: false, error: "format" };
  const b = raw as Record<string, unknown>;
  if (b.format !== "atria-backup") return { ok: false, error: "format" };
  if (b.version !== 1) return { ok: false, error: "version" };
  const org = b.organization as Record<string, unknown> | undefined;
  if (!org || typeof org.id !== "string" || typeof org.name !== "string" || !isArr(b.documents) || !isArr(b.projects) || !isArr(b.applications) || !isArr(b.people)) return { ok: false, error: "content" };
  const ownedBy = (xs: unknown[]) => xs.every((x) => !!x && typeof x === "object" && typeof (x as { id?: unknown }).id === "string" && (x as { organizationId?: unknown }).organizationId === org.id);
  if (b.letters !== undefined && !isArr(b.letters)) return { ok: false, error: "content" };
  if (b.equipment !== undefined && !isArr(b.equipment)) return { ok: false, error: "content" };
  if (b.drafts !== undefined && !isArr(b.drafts)) return { ok: false, error: "content" };
  if (![b.documents, b.projects, b.applications, b.people, ...(isArr(b.letters) ? [b.letters] : []), ...(isArr(b.equipment) ? [b.equipment] : []), ...(isArr(b.drafts) ? [b.drafts] : [])].every(ownedBy)) return { ok: false, error: "content" };
  for (const [key, check] of Object.entries(SHAPE)) {
    const list = b[key];
    if (list === undefined) continue;
    if (!(list as unknown[]).every((x) => rec(x) && check(x))) return { ok: false, error: "content" };
  }
  const total = [b.documents, b.projects, b.applications, b.people, b.letters, b.equipment, b.drafts].reduce<number>((n, l) => n + (isArr(l) ? l.length : 0), 0);
  if (total > MAX_RECORDS) return { ok: false, error: "content" };
  return { ok: true, backup: raw as Backup };
}

export async function summarizeBackup(repos: Repositories, b: Backup): Promise<BackupSummary> {
  const exists = (await repos.organizations.list()).some((o) => o.id === b.organization.id);
  return { drafts: (b.drafts ?? []).length, equipment: (b.equipment ?? []).length, letters: (b.letters ?? []).length, name: b.organization.name, documents: b.documents.length, projects: b.projects.length, applications: b.applications.length, people: b.people.length, exportedAt: b.exportedAt, exists };
}

/**
 * Wczytuje kopię jako organizację. Nigdy nie nadpisuje istniejącej: gdy identyfikator jest zajęty,
 * wszystkie identyfikatory dostają nowe wartości (z zachowaniem powiązań), a nazwa dopisek „(kopia)”.
 */
export async function importBackup(repos: Repositories, b: Backup, newId: () => string = () => crypto.randomUUID()): Promise<Organization> {
  const orgs = await repos.organizations.list();
  const exists = orgs.some((o) => o.id === b.organization.id);
  // Identyfikatory rekordów zajęte w którejkolwiek organizacji: import nie może ich nadpisać.
  const taken = new Set<string>();
  for (const o of orgs) {
    const lists = await Promise.all([repos.documents.list(o.id), repos.projects.list(o.id), repos.applications.list(o.id), repos.people.list(o.id), repos.letters.list(o.id), repos.equipment.list(o.id), repos.drafts.list(o.id)]);
    for (const l of lists) for (const x of l) taken.add(x.id);
  }
  const records = [...b.documents, ...b.projects, ...b.applications, ...b.people, ...(b.letters ?? []), ...(b.equipment ?? []), ...(b.drafts ?? [])];
  let data: Backup = b;
  const ids = new Map<string, string>();
  if (exists) ids.set(b.organization.id, newId());
  for (const x of records) if (exists || taken.has(x.id)) ids.set(x.id, newId());
  if (ids.size > 0) {
    // Zamieniamy tylko całe wartości tekstowe równe staremu identyfikatorowi (z cudzysłowami), więc nie ruszamy innych tekstów.
    const json = JSON.stringify(b).replace(/"((?:[^"\\]|\\.)*)"/g, (m, s: string) => (ids.has(s) ? JSON.stringify(ids.get(s)) : m));
    data = JSON.parse(json) as Backup;
    if (exists) data.organization = { ...data.organization, name: `${data.organization.name} (kopia)` };
  }
  const orgId = data.organization.id;
  try {
    await repos.organizations.save(data.organization);
    for (const d of data.documents) await repos.documents.save(d);
    for (const p of data.projects) await repos.projects.save(p);
    for (const a of data.applications) await repos.applications.save(a);
    for (const p of data.people) await repos.people.save(p);
    for (const l of data.letters ?? []) await repos.letters.save(l);
    for (const e of data.equipment ?? []) await repos.equipment.save(e);
    for (const e of data.drafts ?? []) await repos.drafts.save(e);
  } catch (err) {
    await repos.organizations.remove(orgId); // wycofanie częściowego importu (usuwa tylko nową organizację)
    throw err;
  }
  return data.organization;
}
