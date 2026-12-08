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
