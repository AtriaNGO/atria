# Decyzje projektowe Atria (MVP demo)

Dziennik ustaleń z właścicielem produktu. Aktualizuj przy każdej zmianie kierunku.

## Cel
Szybkie MVP jako **aplikacja webowa (demo)**, budowana jako statyczny build, który da się podpiąć pod stronę. Docelowo aplikacja desktopowa, potem mobilna (iOS/Android). Architektura od początku pod **SaaS**.

## Użytkownicy i skala pilotażu
- Pierwszy użytkownik: zarząd organizacji (chcemy go odciążyć z obowiązków).
- Jedno konto na organizację.
- Pilotaż: 10 organizacji, ok. 100 dokumentów miesięcznie każda.
- Organizacje: większość pełna księgowość, ok. 20% uproszczona.
- Etap 1 bez AI – tylko rdzeń. Bez funkcji spoza szkicu, bez zbędnych logowań.
- Wszystko działa lokalnie. Strona marketingowa jest osobnym projektem i zostanie połączona później (brak dostępu do jej kodu) – demo ma być samodzielnym buildem.

## Zatwierdzone odpowiedzi (10 pytań)
1. **Stack:** Vite + React + TypeScript; Tauri (desktop) i Capacitor (iOS/Android) później. *(Rozmowy z AI o stacku nie otrzymałem – do wklejenia, zweryfikować zgodność.)*
2. **Dane:** warstwa danych za interfejsami repozytoriów (local-first), tak aby podmiana na backend SaaS nie wymagała przepisywania. Profesjonalnie, bez podwójnej pracy.
3. **Repo:** jedno monorepo pnpm + Turborepo.
4. **Multi-tenant:** każda tabela ma `organization_id`; w demo lokalny workspace na organizację, w SaaS Postgres z RLS.
5. **Onboarding:** 4 krótkie kroki (dane organizacji → forma księgowości i rok obrotowy → plan kont z szablonu NGO → pierwszy projekt/dotacja lub import).
6. **Forma ksiąg:** jeden silnik (dekrety, plan kont), dwa tryby widoku (pełna / uproszczona).
7. **Język:** PL domyślnie, EN przez i18n od początku.
8. **Dostęp:** bez logowania, ale z warstwą sesji (`AuthService`, implementacja lokalna) pod przyszłe auth.
9. **Dane demo:** gotowa przykładowa fundacja (oznaczona „Przykład”) + „Zacznij od zera”; reset w ustawieniach.
10. **Szkic:** artefakt „Księgi NGO – demo” (hasło u właściciela, nie zapisujemy go w repo) – analiza po odblokowaniu w panelu.

11. **Zakres v1:** wszystkie 19 modułów szkicu, w uporządkowanej formie (grupy w menu, krótkie formularze). Bez funkcji AI (skan, import wyciągu, generowanie pism) – tylko ręczne ścieżki. Kolejność budowy: rdzeń księgowy → dotacje → terminy/pulpit → kadry → reszta.

## Przegląd stacku (po pytaniu „czy na pewno najlepszy”)
Werdykt: **powłoka klienta zostaje**, ale doprecyzowujemy warstwy, które decydują o „bez podwójnej roboty”. Rozmowy z AI o stacku nie znaleziono (sesje, Notion) – werdykt jest niezależny od niej.

- **UI:** Vite + React + TS jako SPA. SSR nic nie daje (statyczny build, aplikacja za sesją). Marka to czysty CSS (tokeny, oklch, szkło), więc web UI na każdej platformie; React Native/Flutter oznaczałyby przebudowę warstwy marki.
- **Domena:** czysty pakiet TS bez zależności od storage (kwoty w groszach jako liczby całkowite, bilans dekretu Wn = Ma, blokada okresów, walidacje w zod). Ten sam kod uruchomi się w przeglądarce, na desktopie i na serwerze Node.
- **Dane w demo:** interfejsy repozytoriów + adapter lokalny. Domyślnie IndexedDB (Dexie): przy ok. 1000 dokumentów miesięcznie w całym pilotażu to wystarcza, a statyczny hosting nie wymaga nagłówków COOP/COEP. SQLite WASM (OPFS) odłożone: wymaga workera, w źródłach brak deklaracji produkcyjnej stabilności trwałości, problemy wielu kart. Wrócimy do tego, jeśli zapytania raportowe okażą się za wolne.
- **Backend SaaS (później):** Node/TS + Postgres z RLS po `organization_id`, ten sam pakiet domeny i schematy zod, pliki skanów w magazynie zgodnym z S3, auth przez wymienialny `AuthService`.
- **Mobile:** Capacitor (dojrzałe wtyczki kamery i plików na skany dokumentów). Tauri Mobile otwarte: nie znaleziono oficjalnej wtyczki kamery, tylko wczesne, trzecie (głównie Android). Decyzja dopiero przy starcie mobile.

Formalny zapis: [adr/0001-stack-i-architektura.md](adr/0001-stack-i-architektura.md).

## Zasady
Marka: `brand/BRAND.md`. Kod: małe formularze, UX uporządkowany, tokeny zamiast hex, demo rozwijane później.

## Postęp
- [x] Zasady marki w repo
- [x] Decyzje stackowe (10 pytań)
- [x] Analiza szkicu: [SKETCH-ANALYSIS.md](SKETCH-ANALYSIS.md) (plik w `docs/sketch/`)
- [ ] Szkielet monorepo

## Aktualizacja (8 grudnia 2026)
- **UEPiK** (uproszczona ewidencja przychodów i kosztów) jest osobnym reżimem ewidencji, nie widokiem pełnych ksiąg. Zastępuje decyzję „jeden silnik, dwa widoki”. Zob. `docs/adr/0002-uepik.md`. Przepisy do potwierdzenia przed M6.
- **Pilotaż** 10 organizacji rusza na backendzie. Demo lokalne służy tylko do klikania, bez prawdziwych danych osobowych.
- **Weryfikacja:** teraz agenci z bazą wiedzy w `docs/knowledge/`; księgowa i zarząd sprawdzają przed pilotażem (M9.6).
- **Plan:** `docs/PLAN.md` (v2), zasady UX w `docs/ux/ZASADY.md`, inwentaryzacja szkicu w `docs/sketch/INWENTARYZACJA.md`.

## Postęp (8 grudnia 2026)
- M0 plaster, M1 silnik ksiąg, M2 organizacje i onboarding: zrobione i zacommitowane.
- UI: pulpit „do zrobienia teraz” (10 kontroli w domain/checks.ts), wynik i zamknięcie roku (podgląd PK, cofnięcie), pulpit, terminy, dokumenty (faktura kosztowa), wyciąg (14 operacji), dziennik, rozrachunki, ZOiS, plan kont, projekty (budżet), darowizny, ustawienia, panel dostępności.
- Przeglądy agentów (marka, a11y, księgowa): poprawki naniesione. Otwarte uwagi księgowe „do potwierdzenia”: zwrot dotacji, rozliczanie dotacji w czasie, układ RZiS wg załącznika 6, progi 1 500/3 500 zł.
- Dług UX: formularz projektu ma ponad 7 pól (do podziału na kroki); toast i komunikaty ładowania do dopracowania.
- Dokumenty: faktura kosztowa, sprzedaży (z zaksięgowaniem wpływu) i zapis ręczny PK. Wskaźniki projektu (stany wg dodatku B) i wkład własny (finansowy, osobowy, rzeczowy). Brak: formularze UZ/RK/BO,  kadry, delegacje, wyposażenie, pisma, edytor, sprawozdanie roczne, tools/parity, Playwright, logo SVG, CI deploy.

## Stan MVP (8 grudnia 2026, wieczór)
- **Zrobione:** M0–M8 w wersji demo (19 modułów, UEPiK, kadry, dotacje, pisma, wzory, sprawozdanie), logo i ikony z brandbooka (`docs/brand/`, `apps/web/public/brand/`), 14 testów E2E (w tym axe jasny/ciemny, 360 px, migracja bazy), testy domeny i parity, CI z E2E.
- **Przeglądy:** marka TAK z uwagami drobnymi; UX (ux-ui-max) TAK po poprawkach; raporty w `docs/reviews/`.
- **Czeka na decyzję właściciela:** (1) zgoda na instalację Rusta do smoke testu Tauri (M9.5); (2) akceptacja faviconu narysowanego w repo (`apps/web/public/favicon.svg`); (3) przegląd księgowej i zarządu (M9.6): stawki 2026, ulga dla młodych (uproszczenie opisane w DEVIATIONS), układ RZiS i bilansu, zwrot dotacji; (4) czy robić wersję EN (dziś tylko PL, przełącznik języka pominięty).
- **Znany dług:** pozycje budżetu i księgowanie ręczne mają dużo pól; dwa toasty mogą się nakładać; brak „Cofnij” przy usunięciu organizacji; błędy zapisu obsługuje tylko globalny komunikat.

## Decyzje właściciela (8 grudnia 2026)
- **Tauri / Rust:** odłożone na później, na razie tylko uruchomienie aplikacji w przeglądarce.
- **Favicon** (`apps/web/public/favicon.svg`): akceptowany na razie, do zastąpienia przez docelowy od projektanta.
- **Język:** dziś tylko polska wersja, przełącznik PL/EN pominięty.
- **Weryfikacja merytoryczna:** księgowa sprawdzi stawki, ulgę dla młodych i układ sprawozdań (M9.6).

## 2026-12-08 · Język
Potwierdzone przez właściciela: aplikacja zostaje tylko po polsku. Wersja angielska (M9.2) wypada z zakresu MVP.

## 2026-12-08: zamknięcie MVP
- **Decyzja (Konrad):** MVP zamknięte. M9.6 (przegląd przez księgową i zarząd) i M9.5 (Tauri) przesunięte po MVP. Wersja EN usunięta z zakresu. Demo pozostaje oznaczone „do weryfikacji księgowej”; przegląd M9.6 jest warunkiem pilotażu.
