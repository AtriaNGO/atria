import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = ["/", "/terminy", "/dokumenty", "/zois", "/projekty", "/kadry", "/ustawienia", "/wnioski", "/delegacje", "/pisma", "/wyposazenie", "/rozrachunki", "/dziennik"];

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { localStorage.clear(); indexedDB.databases().then((d) => d.forEach((x) => x.name && indexedDB.deleteDatabase(x.name))); });
  await page.goto("/");
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
});

for (const scheme of ["light", "dark"] as const) {
  test(`axe: brak poważnych naruszeń, motyw ${scheme}, 1280 px`, async ({ page }) => {
    test.setTimeout(120000); // 13 ekranów z danymi z całego roku
    await page.emulateMedia({ colorScheme: scheme });
    await page.reload();
    for (const r of routes) {
      await page.goto(`/#${r}`);
      await page.waitForLoadState("networkidle");
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${r}: ${v.id} (${v.nodes.length})`), `${scheme} ${r}`).toEqual([]);
    }
  });
}

test("360 px: brak poziomego przewijania strony i axe bez poważnych naruszeń", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const r of routes) {
    await page.goto(`/#${r}`);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `przewijanie poziome na ${r}`).toBeLessThanOrEqual(1);
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(res.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${r}: ${v.id}`)).toEqual([]);
  }
});
