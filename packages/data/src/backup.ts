import type { Equipment, Letter, Application, Document, Organization, Person, Project } from "@atria/domain";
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
}

export interface BackupSummary { equipment: number; letters: number; name: string; documents: number; projects: number; applications: number; people: number; exportedAt: string; exists: boolean }

export async function exportOrganization(repos: Repositories, orgId: string): Promise<Backup> {
  const organization = (await repos.organizations.list()).find((o) => o.id === orgId);
  if (!organization) throw new Error("organization-not-found");
  const [documents, projects, applications, people, letters, equipment] = await Promise.all([
    repos.documents.list(orgId), repos.projects.list(orgId), repos.applications.list(orgId), repos.people.list(orgId), repos.letters.list(orgId), repos.equipment.list(orgId),
  ]);
  return { format: "atria-backup", version: 1, exportedAt: new Date().toISOString(), organization, documents, projects, applications, people, letters, equipment };
}

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);

/** Sprawdza strukturę pliku. Zwraca kopię albo kod błędu (tekst do i18n po stronie UI). */
export function parseBackup(text: string): { ok: true; backup: Backup } | { ok: false; error: "json" | "format" | "version" | "content" } {
  let raw: unknown;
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
  if (![b.documents, b.projects, b.applications, b.people, ...(isArr(b.letters) ? [b.letters] : []), ...(isArr(b.equipment) ? [b.equipment] : [])].every(ownedBy)) return { ok: false, error: "content" };
  return { ok: true, backup: raw as Backup };
}

export async function summarizeBackup(repos: Repositories, b: Backup): Promise<BackupSummary> {
  const exists = (await repos.organizations.list()).some((o) => o.id === b.organization.id);
  return { equipment: (b.equipment ?? []).length, letters: (b.letters ?? []).length, name: b.organization.name, documents: b.documents.length, projects: b.projects.length, applications: b.applications.length, people: b.people.length, exportedAt: b.exportedAt, exists };
}

/**
 * Wczytuje kopię jako organizację. Nigdy nie nadpisuje istniejącej: gdy identyfikator jest zajęty,
 * wszystkie identyfikatory dostają nowe wartości (z zachowaniem powiązań), a nazwa dopisek „(kopia)”.
 */
export async function importBackup(repos: Repositories, b: Backup, newId: () => string = () => crypto.randomUUID()): Promise<Organization> {
  const exists = (await repos.organizations.list()).some((o) => o.id === b.organization.id);
  let data: Backup = b;
  if (exists) {
    const ids = new Map<string, string>();
    for (const x of [b.organization, ...b.documents, ...b.projects, ...b.applications, ...b.people, ...(b.letters ?? []), ...(b.equipment ?? [])]) ids.set(x.id, newId());
    // Zamieniamy tylko całe wartości tekstowe równe staremu identyfikatorowi (z cudzysłowami), więc nie ruszamy innych tekstów.
    const json = JSON.stringify(b).replace(/"((?:[^"\\]|\\.)*)"/g, (m, s: string) => (ids.has(s) ? JSON.stringify(ids.get(s)) : m));
    data = JSON.parse(json) as Backup;
    data.organization = { ...data.organization, name: `${data.organization.name} (kopia)` };
  }
  await repos.organizations.save(data.organization);
  for (const d of data.documents) await repos.documents.save(d);
  for (const p of data.projects) await repos.projects.save(p);
  for (const a of data.applications) await repos.applications.save(a);
  for (const p of data.people) await repos.people.save(p);
  for (const l of data.letters ?? []) await repos.letters.save(l);
  for (const e of data.equipment ?? []) await repos.equipment.save(e);
  return data.organization;
}
