import { describe, expect, it } from "vitest";
import { createMemoryRepositories, exportOrganization, importBackup, parseBackup, seedDocuments, SAMPLE_ORG } from "./index";
import type { Document } from "@atria/domain";

describe("izolacja organizacji", () => {
  it("lista dokumentów nie miesza organizacji, usunięcie czyści dane organizacji", async () => {
    const r = createMemoryRepositories();
    await r.organizations.save(SAMPLE_ORG);
    for (const d of seedDocuments("A")) await r.documents.save(d);
    for (const d of seedDocuments("B").map((x) => ({ ...x, id: "b-" + x.id }))) await r.documents.save(d);
    expect((await r.documents.list("A")).every((d) => d.organizationId === "A")).toBe(true);
    expect(await r.documents.list("C")).toHaveLength(0);
    await r.organizations.remove("A");
    expect(await r.documents.list("A")).toHaveLength(0);
    expect(await r.documents.list("B")).toHaveLength(2);
  });
});

describe("usuwanie dokumentu", () => {
  it("nie usuwa dokumentu innej organizacji", async () => {
    const r = createMemoryRepositories();
    const base: Omit<Document, "id" | "organizationId"> = { kind: "PK", number: "1", date: "2026-01-01", counterparty: "", description: "", amount: 1, paid: true, entries: [] };
    await r.documents.save({ ...base, id: "d1", organizationId: "A" });
    await r.documents.remove("B", "d1");
    expect(await r.documents.list("A")).toHaveLength(1);
    await r.documents.remove("A", "d1");
    expect(await r.documents.list("A")).toHaveLength(0);
  });
});

describe("przykładowa organizacja UEPiK", () => {
  it("wpisy nie mają dekretów i mają kategorię", async () => {
    const { seedUepikDocuments, SAMPLE_UEPIK_ORG } = await import("./index");
    const docs = seedUepikDocuments(SAMPLE_UEPIK_ORG.id);
    expect(SAMPLE_UEPIK_ORG.regime).toBe("uepik");
    expect(docs.every((d) => d.entries.length === 0 && d.uepik && (d.uepik.revenue || d.uepik.cost))).toBe(true);
  });
});

describe("kopia zapasowa", () => {
  it("eksport i import odtwarza dane, a przy zajętym id tworzy osobną kopię z zachowanymi powiązaniami", async () => {
    const r = createMemoryRepositories();
    await r.organizations.save(SAMPLE_ORG);
    for (const d of seedDocuments(SAMPLE_ORG.id)) await r.documents.save(d);
    const backup = await exportOrganization(r, SAMPLE_ORG.id);
    const parsed = parseBackup(JSON.stringify(backup));
    expect(parsed.ok).toBe(true);
    const fresh = createMemoryRepositories();
    const restored = await importBackup(fresh, backup);
    expect(restored.id).toBe(SAMPLE_ORG.id);
    expect(await fresh.documents.list(SAMPLE_ORG.id)).toHaveLength(backup.documents.length);
    let n = 0;
    const copy = await importBackup(r, backup, () => `new-${++n}`);
    expect(copy.id).not.toBe(SAMPLE_ORG.id);
    expect(copy.name).toContain("(kopia)");
    expect(await r.documents.list(SAMPLE_ORG.id)).toHaveLength(backup.documents.length);
    const copied = await r.documents.list(copy.id);
    expect(copied).toHaveLength(backup.documents.length);
    expect(copied.every((d) => d.organizationId === copy.id)).toBe(true);
  });
  it("odrzuca pliki niepoprawne albo z cudzymi danymi", () => {
    expect(parseBackup("nie json")).toEqual({ ok: false, error: "json" });
    expect(parseBackup("{}")).toEqual({ ok: false, error: "format" });
    expect(parseBackup(JSON.stringify({ format: "atria-backup", version: 2 }))).toEqual({ ok: false, error: "version" });
    const bad = { format: "atria-backup", version: 1, organization: { id: "A", name: "A" }, documents: [{ id: "x", organizationId: "B" }], projects: [], applications: [], people: [] };
    expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: "content" });
  });
});

describe("bezpieczeństwo importu kopii", () => {
  it("plik z nową organizacją, ale cudzymi id rekordów, nie nadpisuje danych innej organizacji", async () => {
    const r = createMemoryRepositories();
    await r.organizations.save(SAMPLE_ORG);
    const victim = seedDocuments(SAMPLE_ORG.id);
    for (const d of victim) await r.documents.save(d);
    const before = JSON.stringify(await r.documents.list(SAMPLE_ORG.id));
    const evil = await exportOrganization(r, SAMPLE_ORG.id);
    evil.organization = { ...evil.organization, id: "obca-org" };
    evil.documents = evil.documents.map((d) => ({ ...d, organizationId: "obca-org", description: "ZMIENIONE" }));
    const parsed = parseBackup(JSON.stringify(evil));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) await importBackup(r, parsed.backup);
    expect(JSON.stringify(await r.documents.list(SAMPLE_ORG.id))).toBe(before);
    expect((await r.documents.list("obca-org"))).toHaveLength(evil.documents.length);
  });
  it("odrzuca rekordy o złym kształcie", () => {
    const base = { format: "atria-backup", version: 1, exportedAt: "x", organization: { id: "o", name: "N" }, projects: [], applications: [], people: [] };
    const bad = { ...base, documents: [{ id: "d", organizationId: "o", kind: "FZ", number: "1", date: "2026-01-01", amount: "dużo", paid: false, entries: [] }] };
    expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: "content" });
    const bad2 = { ...base, documents: [{ id: "d", organizationId: "o", kind: "FZ", number: "1", date: "2026-01-01", amount: 1, paid: false, entries: [{ debit: 5 }] }] };
    expect(parseBackup(JSON.stringify(bad2))).toEqual({ ok: false, error: "content" });
  });
});

describe("dane przykładowe: cały rok", async () => {
  const { seedBundle, SAMPLE_ORG } = await import("./index");
  const b = seedBundle(SAMPLE_ORG.id);
  it("każdy miesiąc ma dokumenty, każdy dokument ma dekret, numery się nie powtarzają", () => {
    const months = new Set(b.documents.map((d) => d.date.slice(5, 7)));
    expect(months.size).toBe(12);
    for (const d of b.documents) expect(d.entries.length, d.number).toBeGreaterThan(0);
    expect(new Set(b.documents.map((d) => d.number)).size).toBe(b.documents.length);
  });
  it("bank i kasa nigdy nie schodzą poniżej zera, wszystkie moduły mają dane", () => {
    const sorted = [...b.documents].sort((x, y) => x.date.localeCompare(y.date));
    const bal: Record<string, number> = { "130": 0, "100": 0 };
    for (const d of sorted) for (const e of d.entries) {
      if (e.debit in bal) bal[e.debit]! += e.amount;
      if (e.credit in bal) bal[e.credit]! -= e.amount;
      expect(bal["130"]!, d.number).toBeGreaterThanOrEqual(0);
      expect(bal["100"]!, d.number).toBeGreaterThanOrEqual(0);
    }
    expect(b.projects.length).toBeGreaterThanOrEqual(2);
    expect(b.letters.length).toBeGreaterThanOrEqual(5);
    expect(b.equipment.length).toBeGreaterThanOrEqual(3);
    expect(b.documents.some((d) => d.delegation)).toBe(true);
    expect(b.documents.filter((d) => d.kind === "UZ").length).toBeGreaterThanOrEqual(4);
    expect(b.documents.some((d) => !d.paid && d.kind === "FS")).toBe(true);
  });
});

describe("dane przykładowe: brak dat z przyszłości", async () => {
  const { seedBundle, seedUepikBundle, SAMPLE_ORG, SAMPLE_UEPIK_ORG } = await import("./index");
  it("żaden dokument nie jest późniejszy niż 5 grudnia 2026", () => {
    for (const b of [seedBundle(SAMPLE_ORG.id), seedUepikBundle(SAMPLE_UEPIK_ORG.id)]) for (const d of b.documents) expect(d.date <= "2026-12-05", `${d.number} ${d.date}`).toBe(true);
  });
});

describe("historia zmian", () => {
  it("dopisuje wpis przy dodaniu, edycji (z polami przed i po) i usunięciu; bez zmian nie dopisuje nic", async () => {
    const { createMemoryRepositories, createMemoryAudit, withAudit } = await import("./index");
    const audit = createMemoryAudit();
    const r = withAudit(createMemoryRepositories(), audit, () => "Test");
    const d = { id: "d1", organizationId: "A", kind: "FZ" as const, number: "FZ/1", date: "2026-01-02", counterparty: "Darczynca", description: "", amount: 100, paid: true, entries: [] };
    await r.documents.save(d);
    await r.documents.save({ ...d, counterparty: "Darczyńca" });
    await r.documents.save({ ...d, counterparty: "Darczyńca" });
    await r.documents.remove("A", "d1");
    const log = await audit.list("A");
    expect(log.map((e) => e.action).sort()).toEqual(["create", "delete", "update"]);
    const upd = log.find((e) => e.action === "update")!;
    expect(upd.changes).toEqual([{ field: "counterparty", before: "Darczynca", after: "Darczyńca" }]);
    expect(upd.actor).toBe("Test");
    expect(await audit.list("B")).toHaveLength(0);
  });
});
