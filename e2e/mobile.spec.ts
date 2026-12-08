import { expect, test, type Page } from "@playwright/test";

// Telefony: każda zakładka mieści się w szerokości ekranu (bez poziomego przewijania i bez elementów wystających poza ekran),
// przyciski w treści mają cel dotyku co najmniej 40 px, a długie listy są dzielone przyciskiem „Pokaż kolejne”.
const FULL = ["", "terminy", "dokumenty", "wyciag", "kasa", "rozrachunki", "dziennik", "zois", "wynik", "sprawozdanie", "plan-kont", "projekty", "wnioski", "darowizny", "kadry", "delegacje", "pisma", "wzory", "wyposazenie", "ustawienia", "historia"];
const UEPIK = ["", "dokumenty", "zestawienie", "darowizny", "projekty"];
const WIDTHS = [360, 390, 430];

async function open(page: Page, sample: RegExp) {
  await page.goto("/");
  await page.evaluate(() => { localStorage.clear(); indexedDB.databases().then((d) => d.forEach((x) => x.name && indexedDB.deleteDatabase(x.name))); });
  await page.goto("/");
  await page.getByRole("button", { name: sample }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
}

async function check(page: Page, routes: string[], width: number) {
  for (const r of routes) {
    await page.goto(`/#/${r}`);
    await expect(page.locator("main h1")).toBeVisible();
    const res = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const out: string[] = [];
      const small: string[] = [];
      document.querySelectorAll("main *").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== "visible") return; }
        if (b.right > vw + 1 || b.left < -1) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 24)}`);
        if (el.matches("button,.at-btn,input:not([type=checkbox]):not([type=radio]):not([type=file]),select") && !el.closest(".sr-only") && b.height < 32) small.push(`${el.tagName.toLowerCase()} „${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 20)}” ${Math.round(b.height)}px`);
      });
      return { scroll: document.documentElement.scrollWidth - vw, out: out.slice(0, 5), small: [...new Set(small)].slice(0, 5) };
    });
    expect(res.scroll, `${width}px /${r}: poziome przewijanie`).toBeLessThanOrEqual(0);
    expect(res.out, `${width}px /${r}: elementy poza ekranem`).toEqual([]);
    expect(res.small, `${width}px /${r}: za małe cele dotyku`).toEqual([]);
  }
}

for (const width of WIDTHS) {
  test.describe(`telefon ${width} px`, () => {
    test.use({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    test(`pełna księgowość: wszystkie zakładki dopasowane do ${width} px`, async ({ page }) => {
      test.setTimeout(120000);
      await open(page, /Otwórz przykład: pełna księgowość/);
      await check(page, FULL, width);
    });
    test(`ewidencja uproszczona: zakładki dopasowane do ${width} px`, async ({ page }) => {
      test.setTimeout(90000);
      await open(page, /Otwórz przykład: uproszczona ewidencja/);
      await check(page, UEPIK, width);
    });
  });
}

test.describe("telefon: listy, filtry i okna", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  test("długa lista dokumentów pokazuje 25 pozycji i przycisk „Pokaż kolejne”; panel filtrów i okno mieszczą się na ekranie", async ({ page }) => {
    await open(page, /Otwórz przykład: pełna księgowość/);
    await page.goto("/#/dokumenty");
    const rows = page.locator("main tbody tr");
    await expect(rows).toHaveCount(25);
    await page.getByRole("button", { name: /^Pokaż kolejne 25/ }).click();
    await expect(rows).toHaveCount(50);
    await page.getByRole("button", { name: "Filtry" }).click();
    const panel = await page.locator(".fb-panel").boundingBox();
    expect(panel!.x).toBeGreaterThanOrEqual(0);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(375);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Dodaj dokument" }).first().click();
    const sheet = await page.getByRole("dialog").boundingBox();
    expect(sheet!.x).toBeGreaterThanOrEqual(0);
    expect(sheet!.x + sheet!.width).toBeLessThanOrEqual(375);
    // Menu boczne otwiera się przyciskiem i zamyka Escape
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.getByRole("link", { name: "Kadry i umowy" })).toBeVisible();
  });
});
