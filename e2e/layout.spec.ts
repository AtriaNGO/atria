import { expect, test } from "@playwright/test";

// Ekrany mieszczą się na jednym ekranie laptopa (1440×900): długie rejestry przewijają się w ramce tabeli, nie cała strona.
const ROUTES = ["", "terminy", "dokumenty", "wyciag", "kasa", "rozrachunki", "dziennik", "zois", "wynik", "sprawozdanie", "plan-kont", "projekty", "wnioski", "darowizny", "kadry", "delegacje", "pisma", "wzory", "wyposazenie", "ustawienia"];

test.use({ viewport: { width: 1440, height: 900 } });

test("1440×900: każdy ekran przykładowej fundacji bez przewijania strony, przyciski-linki z czytelnym tekstem", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { localStorage.clear(); indexedDB.databases().then((d) => d.forEach((x) => x.name && indexedDB.deleteDatabase(x.name))); });
  await page.goto("/");
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  for (const r of ROUTES) {
    await page.goto(`/#/${r}`);
    await expect(page.locator("main h1")).toBeVisible();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(h, `/${r}`).toBeLessThanOrEqual(900);
  }
  // Menu boczne: wszystkie zakładki widoczne bez przewijania, także z rozwiniętą grupą Raporty
  await page.goto("/#/");
  await page.locator(".drawer details").evaluateAll((ds) => ds.forEach((d) => { (d as HTMLDetailsElement).open = true; }));
  const nav = await page.locator(".navscroll").evaluate((el) => [el.scrollHeight, el.clientHeight]);
  expect(nav[0], "menu boczne").toBeLessThanOrEqual(nav[1]! + 1);
  for (const theme of ["light", "dark"]) {
    await page.goto("/#/");
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const [fg, bg] = await page.locator("main a.at-btn").first().evaluate((a) => { const c = getComputedStyle(a); return [c.color, c.backgroundColor]; });
    expect(fg, theme).not.toBe(bg);
  }
});
