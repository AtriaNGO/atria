# Przegląd bezpieczeństwa i prywatności (demo Atria), 2026-12-08

Zakres: packages/data/src, packages/domain/src/templates.ts, apps/web (Settings, People, Templates, store, sw.js), package.json. Kod nie był zmieniany.
Model zagrożeń: demo bez serwera, dane w IndexedDB przeglądarki; głównym wektorem jest złośliwy lub uszkodzony plik kopii oraz przyszłe przeniesienie logiki do SaaS.

## Blokuje

**B1. Import kopii może nadpisać i przejąć rekordy innej organizacji** (packages/data/src/backup.ts:61-71, index.ts:82)
Scenariusz: plik ma `organization.id` nieistniejące lokalnie (np. "x"), ale dokumenty z `organizationId:"x"` i `id` równym id dokumentu, osoby lub projektu z organizacji A. `exists` jest false, więc nie ma przemapowania id. `documents.save` robi `put` po samym `id`, więc rekord A trafia do organizacji "x" (znika z A, treść podmieniona). Dotyczy też projects, people, applications, letters, equipment. W SaaS to przejęcie cudzych danych.
Poprawka: przemapowywać id zawsze (nowe UUID dla organizacji i wszystkich rekordów), albo przed zapisem sprawdzić kolizję id w każdej tabeli. Docelowo `save` ma robić `add` albo sprawdzać `organizationId` istniejącego rekordu i odrzucać różnicę.

**B2. Brak walidacji pól rekordów w parseBackup, trwałe uszkodzenie aplikacji** (backup.ts:34-46)
Scenariusz: sprawdzane są tylko `id` i `organizationId`. Dokument z `entries:"x"`, `amount:"abc"`, `date:123` lub brakiem `date` zostaje zapisany. `list` sortuje po `date` (index.ts:79), raporty liczą na `entries`, więc aplikacja wywala się przy każdym wczytaniu tej organizacji. Użytkownik nie usunie jej z UI, jeśli strona ustawień też się wywala. Organizacja jest sama w sobie "zatruta" na stałe.
Poprawka: walidator schematu dla każdego typu (typy pól, kwoty jako liczby całkowite w zakresie bezpiecznym, daty ISO, `entries` jako tablica o znanych polach i koncie ze słownika, `kind` z listy), nieznane pola odrzucać (lista dozwolonych). Błąd walidacji zamiast crashu.

## Ważne

**W1. Brak limitu rozmiaru i liczby rekordów kopii** (Settings.tsx:27, backup.ts:30)
Scenariusz: plik 500 MB lub milion rekordów; `f.text()` + `JSON.parse` + `JSON.stringify` + regex (backup.ts:65) zjadają pamięć, karta zawiesza się; zapis sekwencyjny `await` w pętli (70-75) bez transakcji.
Poprawka: odrzucić `f.size` powyżej np. 20 MB przed `text()`, limit liczby rekordów (np. 100 tys.), import w jednej transakcji Dexie (wszystko albo nic; dziś przerwany import zostawia pół organizacji).

**W2. Przemapowanie id przez regex po całym JSON-ie** (backup.ts:62-67)
Scenariusz: każda wartość tekstowa równa starym id jest zamieniana, także w opisach i nazwach, oraz klucze/pola dowolnego typu. Odwołania do id spoza kopii (np. `projectId` wskazujący rekord nieobecny w pliku) zostają nietknięte i mogą wskazywać projekt innej organizacji (po usunięciu kopii dane widoczne tylko przez id; dziś brak wycieku, bo każdy `list` filtruje org, ale to dług).
Poprawka: mapować jawnie pola relacyjne (`projectId`, `lineId`, `personId` itp.), a nieznane odwołania zerować.

**W3. `projects.remove(id)` bez organizacji** (index.ts:89, 147; store.tsx:194)
Scenariusz: jedyny remove bez `organizationId`. Dziś `id` pochodzi z listy bieżącej organizacji, ale kontrakt pozwala skasować projekt dowolnej organizacji, gdy w SaaS id przyjdzie z żądania (IDOR). Dodatkowo `ProjectRepository.save` i inne `save` nie sprawdzają, czy istniejący rekord należy do tej samej organizacji.
Poprawka: `remove(org, id)` w interfejsie i obu implementacjach (jak pozostałe); w `save` odrzucać nadpisanie rekordu z innym `organizationId`. Test w data.test.ts: usunięcie cudzego id nie działa.

**W4. Usunięcie projektu nie sprząta powiązań** (store.tsx:193-196)
Scenariusz: dokumenty i wnioski zachowują `projectId`/`lineId` wskazujące nieistniejący projekt; raporty projektowe mogą go pomijać lub wywalić się (docCard pokazuje "brak", reszta nie sprawdzona).
Poprawka: w transakcji zerować `projectId`/`lineId` w dokumentach i wnioskach tej organizacji.

**W5. PESEL w pliku kopii i w wygenerowanych .doc, bez ostrzeżenia** (backup.ts:21-22, Settings.tsx:20, People.tsx:97)
Scenariusz: kopia JSON zawiera `people[].pesel` jawnym tekstem, pobierana do Pobranych/chmury; nazwa pliku z nazwą organizacji. Dokument HR niesie PESEL. Brak informacji dla użytkownika (RODO, art. 5 i 32). W IndexedDB brak szyfrowania.
Poprawka: komunikat przed pobraniem ("kopia zawiera dane osobowe, przechowuj bezpiecznie"), opcja kopii bez PESEL lub szyfrowanej hasłem (WebCrypto AES-GCM); w SaaS szyfrowanie pola po stronie serwera. Do tego wiersz w polityce prywatności demo (wszystkie dane przykładowe).

## Drobne

**D1. XSS: brak podatności w sprawdzonym zakresie.** Brak `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `document.write` w apps/ i packages/ (grep). `toWordHtml` (templates.ts:22) escapuje tytuł i treść (`& < > " '`), a test w domain.test.ts:371 pokrywa przypadek. Zalecenie: dodać CSP (`<meta http-equiv>` lub nagłówek: `default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'`) w apps/web/index.html jako obronę w głąb. Brak CSP dziś.

**D2. Eksport CSV bez ochrony przed formułami** (UepikStatement.tsx:22-24)
Scenariusz: kontrahent lub opis zaczynający się od `=`, `+`, `-`, `@` (np. `=HYPERLINK(...)`) uruchamia formułę po otwarciu w Excelu. Dane mogą pochodzić ze złośliwej kopii.
Poprawka: poprzedzać takie wartości apostrofem lub spacją.

**D3. Nazwa pliku z nazwy organizacji i tytułu** (Settings.tsx:20, Templates.tsx:25, People.tsx:99)
Zamiana znaków spoza `[a-z0-9ąćęłńóśźż]` na `-` jest bezpieczna (brak `/`, `..`). Pusta nazwa daje `atria-kopia--data.json`; kosmetyka. PESEL ani imię osoby nie trafiają do nazw plików ani URL (trasy: tylko `/dokumenty/:id` z UUID). Brak `console.*` w kodzie źródłowym.

**D4. `JSON.parse` z localStorage bez try/catch** (a11y.tsx:13)
Scenariusz: uszkodzony wpis `atria-a11y` wywala aplikację przy starcie (rozszerzenie, ręczna edycja). Poprawka: try/catch z domyślnymi ustawieniami i weryfikacja typów.

**D5. Prototype pollution: niskie ryzyko.** `JSON.parse` tworzy własną właściwość `__proto__`, a spread `{...x}` jej nie ustawia jako prototypu; brak głębokiego merge. Nadal zalecane: odrzucać klucze `__proto__`/`constructor` w walidatorze (B2) i `Object.create(null)` tam, gdzie są słowniki po id (Map w backup.ts jest bezpieczna).

**D6. Service worker** (apps/web/public/sw.js)
Nie cache'uje danych użytkownika: dane są w IndexedDB, a SW obsługuje tylko GET z tego samego origin (powłoka aplikacji), więc brak wycieku PESEL do Cache API. Uwagi: `cache.put` także dla odpowiedzi błędnych (404/500) i bez sprawdzenia `res.ok`, a fallback `caches.match("./")` dla każdej nawigacji; cache nigdy nie jest wersjonowany po buildzie (strategia sieć-pierwsza łagodzi). Poprawka: `if (res.ok && res.type === "basic")` przed zapisem; nie cache'ować ścieżek plików pobieranych (blob: i tak pomija). Przy SaaS wyłączyć cache dla `/api/`.

**D7. Sesja i izolacja w przeglądarce** (index.ts:51-57)
`AuthService` to tylko `localStorage`; każdy skrypt na origin ma dostęp do wszystkich organizacji w IndexedDB. Izolacja jest logiczna, nie kryptograficzna. Akceptowalne w demie; do opisania w ADR 0003 (SaaS: autoryzacja po stronie serwera, `organizationId` z tokenu, nie z klienta). `removeOrg` (index.ts:98-110) kasuje kaskadowo wszystkie 6 tabel w jednej transakcji, filtrując po `organizationId`: poprawnie. Zapytania `list`/`clear`/`remove` dla documents, people, equipment, letters, applications filtrują po organizacji: poprawnie (wyjątek: W3).

**D8. Zależności** (package.json, apps/web/package.json)
Wszystkie z zakresem `^`, sam lockfile pnpm-lock.yaml w repo (dobrze). Runtime: react, react-router-dom, dexie, lucide-react, @fontsource/*; mała powierzchnia. Wersje nietypowo wysokie (np. typescript ^6, vite ^8, eslint ^10): `pnpm audit` nie był uruchamiany w tym przeglądzie (brak dostępu do sieci). Poprawka: dodać `pnpm audit --prod` do CI i włączyć Dependabot lub Renovate; używać `pnpm install --frozen-lockfile`.

## Kolejność napraw
B1, B2, W3 (spójny kontrakt repozytoriów), W1 (limit + transakcja), potem W5, D1 (CSP), D2, reszta.
