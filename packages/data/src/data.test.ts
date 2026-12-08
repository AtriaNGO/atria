import { describe, expect, it } from "vitest";
import { createMemoryRepositories, seedDocuments, SAMPLE_ORG } from "./index";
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
