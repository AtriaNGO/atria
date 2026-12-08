import { describe, expect, it } from "vitest";
import { createMemoryRepositories, seedDocuments, SAMPLE_ORG } from "./index";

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
