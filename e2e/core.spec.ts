import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => { await page.goto("/"); await page.evaluate(() => { localStorage.clear(); indexedDB.databases().then((d) => d.forEach((x) => x.name && indexedDB.deleteDatabase(x.name))); }); await page.goto("/"); });

test("przykładowa fundacja: dodaj fakturę, zapłać, sprawdź obroty i salda", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await page.goto("/#/dokumenty");
  await page.getByRole("button", { name: "Dodaj dokument" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Kontrahent").fill("Dostawca E2E");
  await dialog.getByLabel("Numer faktury").fill("FV/E2E/1");
  await dialog.getByLabel("Kwota brutto").fill("123,00");
  await dialog.getByRole("button", { name: /^Zaksięguj/ }).click();
  await expect(page.getByText("FV/E2E/1")).toBeVisible();
  await page.getByRole("row", { name: /FV\/E2E\/1/ }).getByRole("button", { name: /^Oznacz jako zapłaconą/ }).click();
  await expect(page.getByText("Zapłacona").first()).toBeVisible();
  await page.goto("/#/zois");
  const row = page.getByRole("row", { name: /^202/ });
  await expect(row).toBeVisible();
  await expect(row).toContainText("800,00 zł Ma");
});

test("przykładowa ewidencja uproszczona: pulpit i zestawienie bez planu kont", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: uproszczona ewidencja/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("link", { name: /Plan kont/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Dziennik/ })).toHaveCount(0);
});

test("onboarding od zera: walidacja nazwy i utworzenie organizacji", async ({ page }) => {
  await page.getByLabel("Nazwa organizacji").focus();
  await page.getByLabel("NIP").focus();
  await expect(page.getByText(/wymagane|Uzupełnij/i).first()).toBeVisible();
  await page.getByLabel("Nazwa organizacji").fill("Stowarzyszenie E2E");
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Utwórz organizację" }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
});

test("nieistniejąca strona pokazuje komunikat z powrotem na pulpit", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/nie-ma-takiej");
  await expect(page.getByRole("heading", { name: "Nie ma takiej strony" })).toBeVisible();
});

test("zamknięcie roku: podgląd, zamknięcie i ponowne otwarcie", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/wynik");
  await expect(page.getByRole("heading", { name: "Wynik i zamknięcie roku" })).toBeVisible();
  await page.getByRole("button", { name: "Zamknij rok" }).click();
  await expect(page.getByText("Rok jest zamknięty")).toBeVisible();
  await page.getByRole("button", { name: "Otwórz rok ponownie" }).click();
  await expect(page.getByRole("button", { name: "Zamknij rok" })).toBeVisible();
});

test("kopia zapasowa: pobranie i wczytanie jako nowa organizacja", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/ustawienia");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Pobierz kopię organizacji" }).click()]);
  const path = await download.path();
  await page.locator('input[type="file"]').setInputFiles(path);
  await expect(page.getByText(/dokumentów, .* projektów/)).toBeVisible();
  await page.getByRole("button", { name: "Wczytaj jako nową organizację" }).click();
  await expect(page.getByText("Kopia wczytana.")).toBeVisible();
});
