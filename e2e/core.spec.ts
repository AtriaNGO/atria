import { expect, test } from "@playwright/test";

const next = async (d: import("@playwright/test").Locator, n = 1) => { for (let i = 0; i < n; i++) await d.getByRole("button", { name: "Dalej" }).click(); };

test.beforeEach(async ({ page }) => { await page.goto("/"); await page.evaluate(() => { localStorage.clear(); indexedDB.databases().then((d) => d.forEach((x) => x.name && indexedDB.deleteDatabase(x.name))); }); await page.goto("/"); });

test("przykładowa fundacja: dodaj fakturę, zapłać, sprawdź obroty i salda", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await page.goto("/#/dokumenty");
  await page.getByRole("button", { name: "Dodaj dokument" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Kontrahent").fill("Dostawca E2E");
  await dialog.getByLabel("Numer faktury").fill("FV/E2E/1");
  await next(dialog);
  await dialog.getByLabel("Kwota brutto").fill("123,00");
  await next(dialog, 2);
  await dialog.getByRole("button", { name: /^Zaksięguj/ }).click();
  await expect(page.getByRole("row", { name: /FV\/E2E\/1/ })).toBeVisible();
  await page.getByRole("row", { name: /FV\/E2E\/1/ }).getByRole("button", { name: /^Oznacz jako zapłaconą/ }).click();
  await expect(page.getByText("Zapłacona").first()).toBeVisible();
  await page.goto("/#/zois");
  const row = page.getByRole("row", { name: /^202/ });
  await expect(row).toBeVisible();
  await expect(row).toContainText("8 162,00 zł Ma");
});

test("przykładowa ewidencja uproszczona: pulpit i zestawienie bez planu kont", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: uproszczona ewidencja/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu", exact: true })).toHaveCount(0); // od 900 px menu jest stałe
  await expect(page.getByRole("link", { name: /Plan kont/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Dziennik/ })).toHaveCount(0);
  // Darowizny, kadry i delegacje działają także w ewidencji uproszczonej (plan M6.3)
  await page.getByRole("link", { name: "Darowizny" }).click();
  await expect(page.getByRole("cell", { name: "Anna Darczyńca" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kadry i umowy" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Delegacje i kilometrówka" })).toBeVisible();
  // Z przełącznika organizacji jednym kliknięciem: pełny przykład ze wszystkimi modułami
  await page.getByRole("button", { name: /^Organizacja:/ }).click();
  await page.getByRole("button", { name: /Pełna księgowość \(wszystkie moduły\)/ }).click();
  await page.getByRole("button", { name: "Raporty" }).or(page.getByText("Raporty", { exact: true })).first().click();
  await expect(page.getByRole("link", { name: "Dziennik" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Raport kasowy" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sprawozdanie roczne" })).toBeVisible();
});

test("onboarding: jedno kliknięcie w kartę tworzy pustą organizację", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /Zacznijmy/ })).toBeVisible();
  await page.getByRole("button", { name: /^Uproszczona ewidencja/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Plan kont/ })).toHaveCount(0);
});

test("onboarding: pełna księgowość jednym kliknięciem", async ({ page }) => {
  await page.getByRole("button", { name: /^Pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Organizacja: Moja organizacja/ })).toBeVisible();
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

test("kadry: rachunek do umowy trafia do dokumentów księgowych", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/kadry");
  await page.getByRole("button", { name: "Dodaj osobę" }).first().click();
  const person = page.getByRole("dialog");
  await person.getByLabel("Imię").fill("Anna");
  await person.getByLabel("Nazwisko").fill("Testowa");
  await person.getByLabel("PESEL").fill("44051401359");
  await next(person, 2);
  await person.getByRole("button", { name: "Zapisz osobę" }).click();
  await expect(person).toBeHidden();
  await page.getByRole("button", { name: "Nowy rachunek" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Rodzaj umowy").selectOption({ label: "Umowa o dzieło" });
  const number = await dialog.getByLabel("Numer").inputValue();
  await next(dialog);
  await dialog.getByLabel(/Kwota brutto/).fill("1000,00");
  await expect(dialog.getByText("Do wypłaty").first()).toBeVisible();
  await next(dialog);
  await dialog.getByRole("button", { name: /^Zaksięguj|^Zapisz/ }).click();
  await expect(dialog).toBeHidden();
  await page.goto("/#/dokumenty");
  await expect(page.getByText(number).first()).toBeVisible();
});

test("projekt: przesunięcie środków mieści się w limicie, większe jest odrzucone", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/projekty");
  await page.getByRole("button", { name: "Dodaj projekt" }).first().click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Nazwa projektu").fill("Projekt E2E");
  await form.getByLabel("Kwota dotacji").fill("2000,00");
  await next(form, 2);
  await form.getByLabel("Pozycja 1").fill("Materiały");
  await form.getByLabel("Plan").first().fill("1000,00");
  await form.getByRole("button", { name: "Dodaj pozycję" }).click();
  await form.getByLabel("Pozycja 2").fill("Usługi");
  await form.getByLabel("Plan").nth(1).fill("1000,00");
  await next(form);
  await form.getByRole("button", { name: "Zapisz projekt" }).click();
  await expect(form).toBeHidden();
  const card = page.getByRole("region", { name: "Projekt E2E" });
  // Po zapisie lista projektów przerysowuje się (nowy projekt staje się wybrany); ponawiamy otwarcie menu „Więcej”.
  await expect(async () => {
    if (!(await card.getByRole("button", { name: "Przesuń środki" }).isVisible())) await card.getByText("Więcej", { exact: true }).click();
    await expect(card.getByRole("button", { name: "Przesuń środki" })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
  await card.getByRole("button", { name: "Przesuń środki" }).click();
  const shift = page.getByRole("dialog");
  await shift.getByLabel("Kwota").fill("500,00");
  await shift.getByRole("button", { name: "Przesuń", exact: true }).click();
  await expect(shift.getByRole("alert")).toBeVisible();
  await shift.getByLabel("Kwota").fill("50,00");
  await shift.getByRole("button", { name: "Przesuń", exact: true }).click();
  await expect(shift).toBeHidden();
  await expect(page.getByText("Po przesunięciu").first()).toBeVisible();
});

test("kadry: usunięcie osoby można cofnąć", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/kadry");
  await page.getByRole("button", { name: "Dodaj osobę" }).first().click();
  const d = page.getByRole("dialog");
  await d.getByLabel(/Imię/).fill("Jan");
  await d.getByLabel(/Nazwisko/).fill("Cofnij");
  await d.getByLabel(/PESEL/).fill("44051401359");
  await next(d, 2);
  await d.getByRole("button", { name: "Zapisz osobę" }).click();
  await page.getByRole("button", { name: /^Usuń: Jan Cofnij/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Tak, usuń" }).click();
  await expect(page.getByText("Usunięto: Jan Cofnij.")).toBeVisible();
  await page.getByRole("button", { name: "Cofnij" }).click();
  await expect(page.getByText("Jan Cofnij").first()).toBeVisible();
});

test("migracja: baza w wersji 1 przechodzi do bieżącej bez utraty dokumentów", async ({ page }) => {
  await page.evaluate(async () => {
    await new Promise<void>((res) => { const d = indexedDB.deleteDatabase("atria"); d.onsuccess = () => res(); d.onerror = () => res(); d.onblocked = () => res(); });
    await new Promise<void>((res, rej) => {
      const open = indexedDB.open("atria", 10);
      open.onupgradeneeded = () => {
        const s = open.result.createObjectStore("documents", { keyPath: "id" });
        s.createIndex("organizationId", "organizationId");
        s.createIndex("[organizationId+date]", ["organizationId", "date"]);
      };
      open.onsuccess = () => {
        const tx = open.result.transaction("documents", "readwrite");
        tx.objectStore("documents").put({ id: "stary", organizationId: "o1", kind: "FZ", number: "1/2024", date: "2024-01-10", counterparty: "Stary", description: "", amount: 100, paid: false, entries: [] });
        tx.oncomplete = () => { open.result.close(); res(); };
        tx.onerror = () => rej(tx.error);
      };
      open.onerror = () => rej(open.error);
    });
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: /Zacznijmy/ })).toBeVisible();
  const info = await page.evaluate(() => new Promise<{ version: number; stores: string[]; docs: number }>((res) => {
    const open = indexedDB.open("atria");
    open.onsuccess = () => {
      const db = open.result;
      const stores = [...db.objectStoreNames];
      const req = db.transaction("documents").objectStore("documents").count();
      req.onsuccess = () => { const out = { version: db.version, stores, docs: req.result }; db.close(); res(out); };
    };
  }));
  expect(info.version).toBe(90);
  expect(info.docs).toBe(1);
  for (const s of ["organizations", "projects", "applications", "people", "letters", "equipment"]) expect(info.stores).toContain(s);
});

test("projekt: usunięcie projektu można cofnąć", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/projekty");
  await page.getByRole("button", { name: "Dodaj projekt" }).first().click();
  const form = page.getByRole("dialog");
  await form.getByLabel(/Nazwa projektu/).fill("Projekt do usunięcia");
  await form.getByLabel(/Kwota dotacji/).fill("500,00");
  await next(form, 2);
  await form.getByLabel("Pozycja 1").fill("Wszystko");
  await form.getByLabel("Plan").first().fill("500,00");
  await next(form);
  await form.getByRole("button", { name: "Zapisz projekt" }).click();
  await expect(form).toBeHidden();
  const card = page.locator("section", { hasText: "Projekt do usunięcia" });
  await card.getByText("Więcej", { exact: true }).click();
  await card.getByRole("button", { name: "Usuń projekt", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Tak, usuń" }).click();
  await expect(page.getByText("Usunięto: Projekt do usunięcia.")).toBeVisible();
  await page.getByRole("button", { name: "Cofnij" }).click();
  await expect(page.getByRole("heading", { name: "Projekt do usunięcia", level: 2 })).toBeVisible();
});

test("okno dodawania: Escape przy wpisanych danych pyta o odrzucenie, a fokus trafia na „Wróć do formularza”", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await page.goto("/#/dokumenty");
  await page.getByRole("button", { name: "Dodaj dokument" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Kontrahent/).fill("Test");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wróć do formularza" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await expect(dialog).toBeVisible();
});

test("edycja i usunięcie dokumentu z potwierdzeniem; obie czynności w historii zmian", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await page.goto("/#/darowizny");
  const row = page.getByRole("row", { name: /Maria Szczodra/ });
  await row.getByRole("button", { name: /^Edytuj:/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Kontrahent").fill("Maria Szczodra-Nowak");
  await dialog.getByRole("button", { name: "Zapisz zmiany" }).click();
  await expect(page.getByRole("row", { name: /Maria Szczodra-Nowak/ })).toBeVisible();
  await page.getByRole("row", { name: /Maria Szczodra-Nowak/ }).getByRole("button", { name: /^Usuń/ }).click();
  const confirm = page.getByRole("dialog");
  await expect(confirm.getByRole("button", { name: "Anuluj" })).toBeFocused();
  await confirm.getByRole("button", { name: "Tak, usuń" }).click();
  await expect(page.getByRole("row", { name: /Maria Szczodra-Nowak/ })).toHaveCount(0);
  await page.goto("/#/historia");
  await expect(page.getByRole("row", { name: /Edycja.*Maria Szczodra → Maria Szczodra-Nowak/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Usunięcie.*Maria Szczodra-Nowak/ })).toBeVisible();
});

test("ustawienia: ukrycie pozycji menu bocznego działa od razu i trafia do historii zmian", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  const menu = page.getByRole("navigation", { name: "Menu główne" });
  await expect(menu.getByRole("link", { name: "Raport kasowy" })).toBeVisible();
  await page.goto("/#/ustawienia");
  await page.getByRole("button", { name: "Menu boczne" }).click();
  await page.getByRole("button", { name: /Raport kasowy/ }).click();
  await expect(menu.getByRole("link", { name: "Raport kasowy" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Pulpit/ })).toBeDisabled();
  await page.goto("/#/historia");
  await expect(page.getByRole("row", { name: /Edycja.*Ukryte pozycje menu/ })).toBeVisible();
  await page.goto("/#/ustawienia");
  await page.getByRole("button", { name: "Menu boczne" }).click();
  await page.getByRole("button", { name: "Przywróć wszystkie" }).click();
  await expect(menu.getByRole("link", { name: "Raport kasowy" })).toBeVisible();
});

test("filtry dokumentów: jedna linia, panel po kliknięciu „Filtry”, licznik aktywnych filtrów", async ({ page }) => {
  await page.getByRole("button", { name: /Otwórz przykład: pełna księgowość/ }).click();
  await expect(page.getByRole("heading", { name: "Pulpit" })).toBeVisible();
  await page.goto("/#/dokumenty");
  const bar = page.getByRole("search");
  await expect(bar.getByLabel("Data od")).toHaveCount(0); // daty schowane do czasu otwarcia panelu
  const all = Number((await bar.locator(".fb-count").innerText()).match(/\d+/)![0]);
  await bar.getByRole("button", { name: /^Filtry/ }).click();
  await bar.getByLabel("Kwota od").fill("5000");
  await page.keyboard.press("Escape");
  await expect(bar.getByLabel("Kwota od")).toHaveCount(0);
  await expect(bar.getByRole("button", { name: /^Filtry.*1/ })).toBeVisible();
  await expect(bar.locator(".fb-count")).toContainText(` z ${all}`);
  await bar.getByRole("button", { name: "Wyczyść filtry" }).click();
  await expect(bar.locator(".fb-count")).toHaveText(`${all} pozycji`);
});
