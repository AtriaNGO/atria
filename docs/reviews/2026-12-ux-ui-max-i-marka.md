# Przegląd UX (ui-ux-pro-max) i zgodności z brandbookiem, grudzień 2026

Przeglądy wykonane przez agentów `recenzent-ux` i `straznik-marki` w świeżym kontekście, na kodzie po commicie bb1784b. Brandbook z paczki Atria.zip leży w `docs/brand/`.

## Marka: werdykt TAK, z poprawkami (zero „blokuje”)
Naprawione: więcej niż 2 przyciski w rzędzie (Szablony, Pisma, Projekty → „Więcej” i Seg), podwójny przycisk zamknięcia w panelu dostępności, panel dostępności w i18n, mono tylko dla danych, `summary` jako `.at-btn`.
Otwarte (drobne): przełącznik PL/EN (brak runtime EN), panel dostępności w pasku zamiast na dole szuflady, `#fff/#000` w stylu druku, style inline zamiast `--space-*`.

## UX: werdykt NIE przed poprawkami
Naprawione: oznaczenie pól wymaganych („(wymagane)” + `required`), jedno główne działanie na ekranie kadr, hierarchia nagłówków (h2 zamiast h3), usunięcie wkładu własnego przez `ConfirmRemove`, filtr pism jako Seg.
Otwarte:
1. Budżet pól: formularz projektu, dokumentu, delegacji (kroki).
2. Cofnij (toast) dla usunięć poza dokumentami; podgląd różnic przy wczytaniu kopii.
3. Stany ładowanie/błąd na każdej stronie, obsługa błędów zapisu per formularz.
4. Podsumowanie błędów nad przyciskiem zapisu, błąd przy polu w pozycji budżetu i godzinach.
5. Fokus po zmianie stanu (kopia, rozwinięcie „Więcej”), jawne domyślne w delegacjach, akcje w kartach tabel na 360 px.

## Aktualizacja po poprawkach
Naprawione dodatkowo: formularz projektu (rzadkie pola pod „Więcej szczegółów”, widoczne ≤7 pól), „Cofnij” po usunięciu osoby i wyposażenia (toast w store, test E2E). Otwarte: formularz dokumentu i delegacji (kroki), cofnij dla projektu/organizacji, stany ładowanie/błąd per strona.

## Ponowny przegląd (commit 49b144f): werdykt UX TAK, zero „blokuje”
Blokery (budżet pól, Cofnij) uznane za zamknięte. Po przeglądzie naprawiono: usunięcie projektu w jednym kroku z Cofnij, „Usuń” osoby w menu „Więcej”.
Otwarte (ważne/drobne): pola pozycji budżetu i księgowania ręcznego (liczba pól, oznaczenia, błędy przy polu), delegacje bez edycji/usuwania, dwa toasty naraz (Dokumenty i globalny), axe nie obejmuje otwartych formularzy, ujednolicenie „Więcej”.

## Aktualizacja po c3a7cd4 (przegląd całej aplikacji: marka, UX, a11y kalendarza)
- Marka: TAK (0 blokujących). UX: NIE z jedną uwagą blokującą (opis opcji „z przykładowymi danymi” w onboardingu), naprawioną: tekst mówi teraz prawdę o zakresie danych i o tym, że usuwa się je razem z organizacją.
- Naprawione: numeracja delegacji (maksimum + 1), pola wymagane w pismach, wyposażeniu i wnioskach, „Przesuń środki” w „Więcej” (max 2 przyciski), kalendarz (etykiety, legenda, aria-live, lokalna data).
- Otwarte (świadomie): kalendarz bez terminów płatności faktur i odpowiedzi na pisma (pulpit je ma), linki w liście terminów, stan ładowania/błędu przy wczytaniu przykładu, Cofnij zamiast „Na pewno?” dla pism i wniosków, dwa toasty w Dokumentach, ujednolicenie „Więcej”, karta przykładu w onboardingu z dwoma przyciskami, panel dostępności w pasku, drobne marki (inline px, #fff/#000 w druku).
