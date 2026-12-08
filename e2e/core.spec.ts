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
  await page.getByRole("row", { name: /FV\/E2E\/1/ }).getByRole("button", { name: "Zapłać" }).click();
  await expect(page.getByText("Zapłacona").first()).toBeVisible();
  await page.goto("/#/zois");
  await expect(page.getByText("202").first()).toBeVisible();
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
