# Plan MVP Atria (wersja 2): kamienie milowe, UX, weryfikacja, agenci

## 1. Kontekst
Atria to SaaS do księgowości i rozliczania dotacji dla NGO. Szkic „Księgi NGO – demo” (`docs/sketch/ksiegi-ngo-demo.html`, 19 modułów w jednym pliku) odwzorowujemy w poprawnej architekturze, zgodnie z `brand/BRAND.md` i z dużo lepszym UX. Plan v1 był listą zadań wyprowadzoną z nazw funkcji. Ta wersja dodaje: pełną inwentaryzację szkicu (dodatki A–C), warstwę UX z mierzalnymi regułami, testy zgodności ze szkicem, agentów z konkretnymi checklistami oraz wcześniejsze klikalne demo.

**Ustalenia obowiązujące:** Vite + React + TS, monorepo pnpm + Turborepo, repozytoria za interfejsami (demo: IndexedDB), `organization_id` wszędzie, PL + EN przez i18n, bez logowania z wymienialnym `AuthService`, onboarding w 4 krokach, przykładowa fundacja + „Zacznij od zera”, wszystkie 19 modułów, bez AI, strona marketingowa osobno.

**Nowe ustalenia z tej rundy:**
- **Demo lokalne służy tylko do klikania.** Pilotaż 10 organizacji rusza dopiero na backendzie. W demie nie przechowujemy prawdziwych danych osobowych (baner + dane przykładowe).
- **„Uproszczona” = UEPiK** (uproszczona ewidencja przychodów i kosztów, art. 10a ustawy o pożytku). To osobny reżim bez podwójnego zapisu. Decyzja „jeden silnik, dwa widoki” zostaje **zastąpiona**: wspólne są dokumenty, kontrahenci, projekty i dotacje, a ewidencja ma dwie strategie (`pełne księgi` / `UEPiK`). Wymaga ADR-0002. Warunki i wzory zestawień UEPiK potwierdzamy w przepisach przed M6 (nie zakładam ich z pamięci).
- **Weryfikacja merytoryczna:** teraz agent „Księgowa NGO” z bazą wiedzy w repo; prawdziwa księgowa i zarząd sprawdzają przed pilotażem.

## 2. Zasady pracy
1. **Szkic jest specyfikacją funkcji, nie wzorem wyglądu ani kodu.** Każdy widok, formularz, generowany dokument i pole ustawień ma wiersz w macierzy śledzenia (dodatek A) ze statusem: zostaje / zmienione / odpada + powód.
2. **Testy zgodności (parity) jako główny dowód poprawności.** Z roboczej kopii szkicu (bez bramki hasła) zbieramy „złote” wyniki funkcji `genLines`, `calcBill`, `rzisData`, `zoisData`, `bilansData`, `tripCalc`, `autoTerms`, `lineRange`, `indState`, `numberFor` na ustalonych danych. Nowy pakiet `domain` musi je odtworzyć. Każde celowe odstępstwo trafia do `docs/DEVIATIONS.md`. To dowodzi wierności szkicowi, nie poprawności prawnej.
3. **Najpierw specyfikacja UX modułu, potem kod.** Każdy kamień milowy zaczyna się od `docs/ux/<moduł>.md` (szablon w rozdz. 5.5), sprawdzonego przez weryfikatorów przed implementacją.
4. **Kto buduje, ten nie weryfikuje.** Weryfikatorzy działają w świeżym kontekście i dostają kod/diff oraz specyfikację, nie streszczenie autora.
5. **Wiedza zostaje w repo:** `docs/DECISIONS.md`, ADR-y, `docs/PLAN.md`, `docs/ux/`, `docs/knowledge/`, `docs/DEVIATIONS.md`, pamięć projektu.

## 3. Architektura (skrót)
```
apps/web            Vite + React + TS, statyczny build
apps/desktop        Tauri (smoke w M9); apps/mobile po v1
packages/domain     czysta logika bez I/O (kwoty, dowody, strategie ewidencji, raporty, dotacje, kadry, terminy)
packages/data       kontrakty repozytoriów, adapter IndexedDB (Dexie), blob store, seed, kopia zapasowa
packages/ui         tokeny z brand/tokens.json, komponenty, wzorce formularzy, Lucide
packages/i18n       PL/EN, formaty kwot i dat, słownik pojęć
packages/config     tsconfig, eslint (granice importów), vitest
tools/parity        zbieranie złotych wyników ze szkicu
.claude/agents      definicje agentów (persony)
```
- `domain` nie importuje `data` ani `ui`. Granice wymusza ESLint.
- **Strategia ewidencji:** interfejs `BookkeepingRegime` (księgowanie dowodu, raporty, zamknięcie roku) z implementacjami `FullLedger` (dekrety Wn/Ma) i `Uepik`.
- **Stawki i limity prawne** (ZUS, PIT, minimalne wynagrodzenie, kilometrówka, dieta, progi) w konfiguracji z datą obowiązywania, nie w kodzie.
- **Załączniki:** kontrakt `BlobStore` (IndexedDB w demie, magazyn S3 w SaaS), limit rozmiaru, podgląd PDF/obrazów.
- **Eksport PDF/DOCX** z bibliotek w paczce (lazy), nie z CDN (szkic nie działa offline).
- **Dane osobowe:** PESEL tylko w encji osoby; błąd szkicu (PESEL kopiowany do pola NIP dowodu księgowego) nie jest przenoszony.

## 6. Kamienie milowe
Bez dat kalendarzowych; kolejność wynika z zależności. Każdy kamień kończy się bramką i opisem „co da się kliknąć”.

### M0 · Fundament i klikalny plaster
Cel: w kilka dni roboczych działający, wdrażalny statyczny build z jedną pełną ścieżką.
- [ ] M0.1 Workspace pnpm, Turborepo, TS, ESLint z granicami pakietów, Prettier, Vitest, Playwright, `pnpm verify`, CI.
- [ ] M0.2 `packages/ui`: tokeny → zmienne CSS (jasny/ciemny), `components.css`, fonty lokalne, Lucide, bazowe wzorce (Button, Field, Table, Sheet, Toast, EmptyState).
- [ ] M0.3 `packages/i18n`: PL + szkielet EN, formaty kwot i dat, słownik pojęć.
- [ ] M0.4 Powłoka: pasek górny, szuflada z grupami, „Przejdź do treści”, router, motyw.
- [ ] M0.5 Minimalny `domain` + `data` dla plastra: kwoty w groszach, dowód FZ i WB, dekret, rozrachunek, ZOiS; repozytoria z `organization_id`; seed „Fundacja Przykładowa”.
- [ ] M0.6 Ścieżka: lista dokumentów → dodaj fakturę → „Zapłać” → Obroty i salda.
- [ ] M0.7 Robocza kopia szkicu bez bramki hasła; `tools/parity` z pierwszymi złotymi wynikami (genLines FZ/WB).
- [ ] M0.8 Definicje agentów w `.claude/agents/` i baza wiedzy `docs/knowledge/` (szkielet).
- [ ] M0.9 Logo SVG z brandbooka do `public/brand/` (pobranie ręczne przez właściciela).
**Klikalne:** przykładowa fundacja, faktura → zapłata → saldo. **Bramka:** Strażnik marki, Audytor a11y, Architekt, Inżynier wydania; akceptacja Konrada.

### M1 · Silnik pełnych ksiąg (domain)
- [ ] M1.1 Kwoty: parsowanie, format PL, „słownie”, zaokrąglenia.
- [ ] M1.2 Plan kont NGO (zespoły 0–8, analityka, konto techniczne), szablon z polityki.
- [ ] M1.3 Dowody: FZ, UZ, FS, WB, RK, PK, BO; generator dekretów; **14** operacji wyciągu/kasy (dodatek B).
- [ ] M1.4 Podział faktury na pozycje budżetu, „z dotacji”, koszt niekwalifikowany.
- [ ] M1.5 Numeracja (ciągła / miesięczna / wg rodzaju), kontrola luk i duplikatów, przenumerowanie z podglądem.
- [ ] M1.6 Rok obrotowy, bilans otwarcia, zamknięcie roku (przeksięgowanie na 860), ponowne otwarcie.
- [ ] M1.7 Rozrachunki i statusy (rozliczony / częściowo / do zapłaty / po terminie).
- [ ] M1.8 Raporty: dziennik, ZOiS (syntetyka/analityka), kartoteka konta, RZiS, bilans.
- [ ] M1.9 Walidacje i ostrzeżenia z dodatku B jako czyste funkcje zwracające kody (teksty w i18n).
- [ ] M1.10 Testy zgodności ze szkicem dla wszystkich powyższych + testy właściwościowe (suma Wn = suma Ma, ZOiS bilansuje się).
**Klikalne:** bez zmian w UI. **Bramka:** agent Księgowa NGO (reguły + wyniki na przykładach), Architekt (czystość `domain`), QA (pokrycie parity).

### M2 · Platforma danych, organizacje, onboarding, ustawienia
- [ ] M2.1 Pełne kontrakty repozytoriów, adapter IndexedDB, migracje schematu, transakcje.
- [ ] M2.2 `AuthService` (sesja lokalna), `TenantContext`, przełączanie organizacji, test izolacji.
- [ ] M2.3 `BlobStore`, przesyłanie plików, podgląd PDF/obrazu.
- [ ] M2.4 Kopia zapasowa: pobranie i wczytanie `.json` z podglądem skutków.
- [ ] M2.5 Onboarding 4 kroków: organizacja (nazwa, NIP, KRS) → forma ewidencji i rok → plan kont z szablonu / kategorie UEPiK → pierwszy projekt lub „Pomiń”.
- [ ] M2.6 Ekran wejścia: przykładowa fundacja / „Zacznij od zera”; baner „Wersja demo – nie wpisuj prawdziwych danych osobowych”; „Wyczyść dane demo”.
- [ ] M2.7 Ustawienia: jednostka (bez pola „dla pism AI”), VAT, numeracja, osoby w opisie dokumentu, kopia, dostosowanie menu i pulpitu.
- [ ] M2.8 Panel dostępności z `BRAND.md` (język, motyw, rozmiar, kontrast, odwrócenie, linki, odstępy, animacje, reset).
**Klikalne:** własna organizacja od zera, przełączanie organizacji. **Bramka:** Prezes (przejście heurystyczne onboardingu), Audytor a11y, Bezpieczeństwo (izolacja, kopia), Strażnik marki.

### M3 · Rdzeń księgowy w UI (pełne księgi)
- [ ] M3.0 Specyfikacje UX: dokumenty, wyciąg, rozrachunki, raporty, plan kont, zamknięcie roku.
- [ ] M3.1 Dokumenty księgowe: lista (filtry: rodzaj, miesiąc, projekt, szukaj; statusy; suma), formularz krokowy, podgląd księgowania.
- [ ] M3.2 Wyciąg bankowy i raport kasowy: operacje w wierszach, „Rozlicza dokument”.
- [ ] M3.3 Polecenie księgowania i bilans otwarcia (tryb ręczny z objaśnieniem).
- [ ] M3.4 Opis dokumentu księgowego + eksport PDF/DOCX.
- [ ] M3.5 Rozrachunki (do zapłaty / do otrzymania wg kontrahenta, „Zapłać”, „Zaksięguj wpływ”), kontrahenci.
- [ ] M3.6 Dziennik, Obroty i salda, kartoteka konta, eksport CSV.
- [ ] M3.7 Wynik (RZiS) i zamknięcie roku z podglądem.
- [ ] M3.8 Plan kont: przegląd, konto analityczne, edycja.
- [ ] M3.9 Kontrola numeracji i naprawa z podglądem.
**Klikalne:** pełny miesiąc i rok księgowy. **Bramka:** Księgowa NGO, Prezes (heurystycznie: dodaj fakturę, zapłać), QA (E2E), Audytor a11y, Strażnik marki, Redaktor UX.

### M4 · Dotacje i projekty
- [ ] M4.0 Specyfikacje UX: projekt, budżet, przesunięcia, rozliczenie, wskaźniki, wnioski, wkład.
- [ ] M4.1 Projekty: lista, formularz krokowy (założenia → budżet → przesunięcia), historia zmian założeń.
- [ ] M4.2 Przegląd projektu: 4 liczby, tabela budżetu ze stanami pozycji, dokumenty projektu, umowa i załączniki.
- [ ] M4.3 Przesunięcia między pozycjami z kontrolą zakresu.
- [ ] M4.4 Wskaźniki: lista, progi, dziennik realizacji, automatyczne z listy uczestników.
- [ ] M4.5 Rozliczenie: terminy sprawozdań, uczestnicy, lista obecności, 7 dokumentów do sprawozdania.
- [ ] M4.6 Wzór opisu dokumentu dla grantodawcy (edycja ręczna szablonu).
- [ ] M4.7 Wnioski grantowe: statusy, liczby, „Utwórz projekt” z przyznanego wniosku.
- [ ] M4.8 Wkład własny: finansowy, osobowy, rzeczowy; oświadczenie, lista potwierdzenia odbioru, zestawienie.
**Klikalne:** projekt od umowy do sprawozdania. **Bramka:** Specjalista ds. dotacji, Księgowa NGO, QA, a11y.

### M5 · Pulpit, terminy, darowizny
- [ ] M5.1 Terminy: automatyczne (dodatek B) + własne, filtr, „Zrobione”.
- [ ] M5.2 Pulpit: „Do zrobienia teraz”, liczby, do zapłaty, miesiące, „Jak nadrobić rok”, konfiguracja sekcji.
- [ ] M5.3 „Do sprawdzenia” (13 kontroli z dodatku B) jako silnik reguł w `domain`.
- [ ] M5.4 Darowizny: lista z kont 701, darczyńcy, potwierdzenie, eksport.
**Klikalne:** pulpit, który mówi, co zrobić. **Bramka:** Prezes (heurystycznie), Strażnik marki, Księgowa NGO.

### M6 · UEPiK (uproszczona ewidencja)
- [ ] M6.0 Baza wiedzy: przepisy, warunki, wzory zestawień (ze źródłami i datą); ADR-0002; potwierdzenie przez agenta Księgowa NGO, a przed pilotażem przez księgową.
- [ ] M6.1 Strategia `Uepik` w `domain`: wpisy przychodów i kosztów w kategoriach, zestawienia wymagane przepisami.
- [ ] M6.2 UI: uproszczony formularz dokumentu (bez dekretu), zestawienia, zamknięcie roku.
- [ ] M6.3 Dotacje, terminy, pulpit, darowizny działają w obu trybach.
- [ ] M6.4 Druga przykładowa organizacja na UEPiK.
**Klikalne:** organizacja na UEPiK od zera. **Bramka:** Księgowa NGO, Prezes, QA (oba tryby).

### M7 · Kadry i administracja
- [ ] M7.0 Specyfikacje UX: osoba, umowa, rachunek, ZUS/PIT, delegacja, wyposażenie.
- [ ] M7.1 Osoby: formularz krokowy, PESEL, małoletni i opiekun, wymagane dokumenty (10 rodzajów), skany.
- [ ] M7.2 Umowy: zlecenie, dzieło, porozumienie wolontariackie; numeracja; kontrola stawki minimalnej; ostrzeżenia.
- [ ] M7.3 Rachunki: wyliczenie (dodatek C), poprawki, księgowanie do dowodu UZ bez gubienia danych.
- [ ] M7.4 ZUS i PIT: zestawienie miesięczne, dane do PIT-11.
- [ ] M7.5 Parametry kadrowe z datą obowiązywania.
- [ ] M7.6 Generowane dokumenty kadrowe (16 rodzajów).
- [ ] M7.7 Delegacje i kilometrówka (tabela przejazdów), stawki, księgowanie.
- [ ] M7.8 Wyposażenie: ewidencja, protokół, powiązanie z fakturą i projektem.
**Klikalne:** osoba → umowa → rachunek → księgi. **Bramka:** Kadrowa/płacowa, Księgowa NGO, Bezpieczeństwo (dane osobowe), a11y.

### M8 · Pisma, wzory dokumentów, sprawozdanie roczne
- [ ] M8.1 Pisma: rejestr wychodzących/przychodzących, znaki `BS`/`WP`, sprawy, termin odpowiedzi, skany.
- [ ] M8.2 Wzory i dokumenty: edytor z 7 wzorami, znaczniki, papier firmowy i stopka, informacja o finansowaniu; sanityzacja HTML.
- [ ] M8.3 Sprawozdanie roczne: bilans, RZiS, informacja dodatkowa, uchwała, dane do CIT-8; ostrzeżenia.
- [ ] M8.4 Jednolity eksport PDF/DOCX (nagłówek, stopka, numeracja stron, układ poziomy dla rejestrów).
**Klikalne:** komplet 19 modułów. **Bramka:** Księgowa NGO, Bezpieczeństwo (XSS), Strażnik marki (wydruki), QA.

### M9 · Hartowanie i wydanie dema
- [ ] M9.1 Pełna regresja E2E w obu trybach ewidencji i obu motywach; test wydajności (1 200 dokumentów w roku).
- [ ] M9.2 Audyt a11y całości; przegląd marki; przegląd tekstów PL; uzupełnienie EN.
- [ ] M9.3 Budżet paczki, lazy loading modułów, PWA.
- [ ] M9.4 Statyczny deploy dema (osobno od strony); instrukcja osadzenia.
- [ ] M9.5 Tauri smoke na tym samym buildzie; notatka o Capacitor. **Przesunięte po MVP (decyzja Konrada, 2026-12-08).**
- [ ] M9.6 Przegląd przez prawdziwą księgową i zarząd; lista poprawek. **Przesunięte po MVP (decyzja Konrada, 2026-12-08); pakiet: `docs/PRZEGLAD-KSIEGOWEJ.md`. Wymagane przed pilotażem.**
- [ ] M9.7 Plan etapu SaaS (backend Node + Postgres z RLS, auth, magazyn plików, migracja danych) jako ADR.
**Bramka wydania:** wszyscy weryfikatorzy + Konrad (GO/NO-GO).

## 7. Agenci (persony robocze)
Uruchamiani jako subagenty w świeżym kontekście, zdefiniowani w `.claude/agents/<nazwa>.md` (rola, zakres, wiedza, checklista, format raportu). Raport każdego weryfikatora: lista uwag z wagą **blokuje / ważne / drobne**, miejsce (`plik:linia` lub ekran), dowód, proponowana poprawka. **Zaliczenie:** zero uwag „blokuje”; „ważne” naprawione lub wpisane do `DEVIATIONS.md` z decyzją Konrada.

### Budujący
| Agent | Zakres | Wejście | Wynik |
|---|---|---|---|
| **Architekt** | Granice pakietów, kontrakty, ADR-y, kolejność | Plan, ADR-y, diff | Decyzje, przegląd struktury |
| **Inżynier silnika** | `packages/domain`, testy parity i właściwościowe | Dodatki B/C, złote wyniki | Kod + testy |
| **Inżynier danych** | `packages/data`, migracje, blob, kopia, tenant | Kontrakty | Kod + testy izolacji |
| **Inżynier frontendu** | `apps/web`, `packages/ui` | Specyfikacja UX modułu | Ekrany + testy komponentów |
| **Projektant UX i redaktor** | `docs/ux/*`, teksty PL/EN, słownik | Inwentaryzacja szkicu, zasady z rozdz. 5 | Specyfikacje przed kodem |

### Weryfikujący
| Agent | Sprawdza | Checklista (skrót) | Kiedy |
|---|---|---|---|
| **Księgowa NGO** (z bazą `docs/knowledge/ksiegowosc-ngo.md`: ustawa o rachunkowości i załącznik dla NGO, UEPiK, CIT, zasady dowodów i numeracji, ze źródłami i datami) | Dekrety, plan kont, ZOiS, RZiS, bilans, zamknięcie roku, UEPiK, opis dokumentu | Każdy rodzaj dowodu i operacji daje poprawne konta; ZOiS się bilansuje; RZiS i bilans zgodne z wzorem; terminy ustawowe; pojęcia użyte poprawnie | M1, M3, M5, M6, M8 |
| **Specjalista ds. dotacji** | Budżet, przesunięcia, kwalifikowalność, wkład, wskaźniki, zestawienia | Zakres przesunięć wg reguły; koszt poza okresem; wkład udokumentowany; zestawienia kompletne | M4, M6 |
| **Kadrowa/płacowa** (baza `docs/knowledge/kadry.md`) | Umowy, rachunki, ZUS, PIT, małoletni, delegacje | Wyliczenie krok po kroku na przykładach; zwolnienia; stawki z datą; lista uproszczeń szkicu oceniona | M7 |
| **Strażnik marki** | Zgodność z `BRAND.md` | Tokeny zamiast hex; brak bocznego paska, pigułek, gradientu na tekście/przyciskach; Ledger/Helvetica/mono wg ról; Lucide; typografia PL | Każdy kamień z UI |
| **Audytor dostępności** | WCAG 2.1 AA | Klawiatura, fokus, etykiety, kontrast w obu motywach i w wysokim kontraście, 200% tekstu, cele 44 px, reduced motion, czytnik | Każdy kamień z UI |
| **Recenzent UX** | Zasady z rozdz. 5 | Budżet pól, jedno główne działanie, stany, błędy przy polu, język, 360 px | Specyfikacja (przed kodem) i ekran (po) |
| **Prezes zarządu** (przejście heurystyczne, nie test z użytkownikiem) | Czy laik wykona zadanie | Scenariusze: onboarding, dodaj fakturę, zapłać, co po terminie, stan projektu; liczba kroków i niezrozumiałych słów | M0, M2, M3, M5, M6 |
| **QA/E2E** | Regresja i dane | Scenariusze Playwright, parity, migracje, wydajność, oba tryby | Każdy kamień |
| **Bezpieczeństwo i prywatność** | Izolacja i dane osobowe | Każde zapytanie filtruje `organization_id`; PESEL tylko w osobie; sanityzacja HTML; zależności; kopia nie miesza organizacji | M2, M7, M8, M9 |
| **Inżynier wydania** | Build i CI | `pnpm verify` zielone, build deterministyczny, budżet paczki, deploy | M0, M9 |

### Bramki ludzkie
- **Konrad:** akceptacja każdego kamienia na klikalnym buildzie.
- **Księgowa i zarząd:** przegląd przed pilotażem (M9.6); wcześniej opcjonalnie po M3 i M7.
- Agent z wiedzą księgową nie zastępuje podpisu człowieka pod stawkami i wzorami sprawozdań; demo oznaczamy „do weryfikacji księgowej” do czasu M9.6.

## 8. Definicja ukończenia zadania
Specyfikacja UX zaakceptowana (dla zadań z UI) · testy jednostkowe i parity zielone · typy i lint czyste · teksty w i18n (PL, klucz EN) · tokeny zamiast hex · stany ładowanie/pusty/błąd · działa na 360 px i klawiaturą · wiersze macierzy śledzenia odhaczone · odstępstwa w `DEVIATIONS.md` · zadanie zamyka weryfikator, nie autor.

## 9. Ryzyka i decyzje otwarte
- **Zakres 19 modułów:** używalne demo już po M5; M6–M8 dokładane kolejno.
- **UEPiK:** warunki stosowania i wzory zestawień do potwierdzenia w przepisach (M6.0).
- **Stawki 2026 ze szkicu** (minimalne 4 806 zł, 31,40 zł/h, wypadkowa 1,67%, ulga dla młodych 85 528 zł, kilometrówka 1,15/0,89/0,69/0,42 zł, dieta 45 zł) do potwierdzenia.
- **Uproszczenia szkicu w kadrach** (próg FP liczony na rachunek, emeryt bez efektu, brak limitu 50% KUP, brak kontroli minimum przy ryczałcie): decyzja „odwzorować czy poprawić” przy M7 z Kadrową.
- **VAT:** szkic ma tylko flagę i notatkę; pełna ewidencja VAT poza zakresem v1.
- **Kopia szkicu w repo** zawiera skrót hasła bramki: przed pierwszym commitem usuwamy bramkę z kopii.
- **Logo i fonty** wymagają ręcznego pobrania zasobów.
- **IndexedDB** może zostać wyczyszczone przez przeglądarkę: demo tylko do klikania, kopia `.json` dostępna.

## 10. Weryfikacja całości
- `pnpm verify` (typy, lint, testy, parity, build) na każdej bramce.
- Playwright: onboarding; faktura → zapłata → ZOiS; projekt → podział faktury → zestawienie; umowa → rachunek → księgi; rok → zamknięcie → sprawozdanie; to samo w UEPiK tam, gdzie dotyczy.
- Raporty weryfikatorów w `docs/reviews/M<n>-<agent>.md`.
- Ręczne przejście Konrada na przykładowej fundacji i pustej organizacji, w obu motywach, na 360 px.

## 11. Po zatwierdzeniu planu (porządki)
Zastąpić `docs/PLAN.md` tą wersją; wydzielić rozdz. 4–5 do `docs/ux/ZASADY.md`; dodatki A–C do `docs/sketch/INWENTARYZACJA.md`; dopisać ustalenia do `docs/DECISIONS.md`; ADR-0002 (UEPiK); zaktualizować pamięć projektu; usunąć bramkę z kopii szkicu.

## Dokumenty powiązane
- Persony użytkowników i zasady UX (rozdz. 4–5): [ux/ZASADY.md](ux/ZASADY.md)
- Macierz śledzenia i reguły (dodatki A–C): [sketch/INWENTARYZACJA.md](sketch/INWENTARYZACJA.md)
- Decyzje: [DECISIONS.md](DECISIONS.md), ADR-y w [adr/](adr/)
- Odstępstwa od szkicu: [DEVIATIONS.md](DEVIATIONS.md)
