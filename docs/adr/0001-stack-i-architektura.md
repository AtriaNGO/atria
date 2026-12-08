# ADR-0001: Stack i architektura MVP (web → desktop → mobile, SaaS)

**Status:** Proposed (do akceptacji przez właściciela produktu)
**Data:** 8 grudnia 2026
**Decydent:** Konrad Kazimierowicz

## Kontekst
Atria to SaaS do księgowości i rozliczania dotacji dla NGO. Etap 1: demo webowe bez AI, lokalnie, jako statyczny build do osadzenia na stronie (osobny projekt, bez dostępu do jej kodu). Docelowo desktop, potem iOS/Android. Pilotaż: 10 organizacji, ok. 100 dokumentów miesięcznie każda; 80% pełna księgowość, 20% uproszczona. Marka to czysty CSS (tokeny, oklch, szkło). Wymóg: unikać podwójnej pracy przy przejściu z demo na backend SaaS.

## Decyzja
- **Klient:** Vite + React + TypeScript (SPA/PWA). Desktop: Tauri. Mobile: Capacitor.
- **Repo:** jedno monorepo pnpm + Turborepo (`apps/web`, później `apps/desktop`, `apps/mobile`, `apps/api`; `packages/ui`, `domain`, `data`, `i18n`, `config`).
- **Domena:** czysty pakiet TS bez zależności od storage: kwoty w groszach (liczby całkowite), bilans dekretu Wn = Ma, blokada okresów, schematy zod. Jeden silnik, dwa tryby widoku (pełna / uproszczona).
- **Dane:** interfejsy repozytoriów z `organization_id` w każdej encji. Adapter demo: IndexedDB (Dexie). Adapter SaaS: API.
- **Backend (później):** Node/TS + Postgres z RLS, współdzielone `domain` i zod, pliki w magazynie zgodnym z S3, `AuthService` wymienialny (w demo lokalna sesja).
- **i18n:** PL domyślnie, EN od początku przez pliki tłumaczeń.

## Rozważone opcje

### A: Vite + React + Tauri/Capacitor (wybrana)
| Wymiar | Ocena |
|---|---|
| Złożoność | Niska |
| Koszt | Niski, jedna baza kodu UI |
| Skalowalność | Dobra, domena i UI współdzielone z serwerem i platformami |
| Zgodność z marką | Pełna (CSS wprost) |

**Plusy:** najszybszy MVP, statyczny build, tokeny marki bez przepisywania, Capacitor ma dojrzałe wtyczki kamery i plików (skany dokumentów).
**Minusy:** WebView na mobile słabszy niż natywny; Tauri wymaga Rusta dla natywnych dodatków.

### B: Next.js + Tauri + Expo
Wyższa złożoność, SSR bez zysku dla aplikacji za sesją, osobne UI mobilne. Odrzucona.

### C: Expo / React Native Web
Jeden kod, ale marka (oklch, szkło, tabele) do przebudowy, słabszy web. Odrzucona.

### D: Flutter
Poza ekosystemem TS, brak współdzielenia domeny z serwerem. Odrzucona.

### Podopcje warstwy danych w demo
- **IndexedDB (wybrana):** proste, statyczny hosting bez nagłówków COOP/COEP; wolumen (~1000 dok./mies. łącznie) jest mały.
- **SQLite WASM (OPFS):** jeden schemat SQL także na serwerze, ale wymaga workera, są ryzyka wielu kart i brak deklaracji produkcyjnej stabilności trwałości w przeglądanych źródłach. Odłożone.
- **Mock API (MSW):** do rozważenia przy wczesnych testach kontraktu API.

## Analiza kompromisów
Najwięcej „podwójnej pracy” kryje się nie w powłoce klienta, tylko w regułach księgowych i modelu danych. Dlatego reguły żyją w czystej domenie TS, a storage jest tylko adapterem. Cena: raporty liczone w TS po stronie klienta w demo, a w SaaS najpierw w tym samym kodzie na serwerze, ewentualnie później w SQL, jeśli skala tego wymaga.

## Konsekwencje
- Łatwiejsze: podmiana demo na SaaS, ten sam kod domeny w przeglądarce i na serwerze, spójna marka.
- Trudniejsze: brak relacyjnych zapytań w demo; synchronizacja offline nie jest celem tego etapu.
- Do ponownej oceny: SQLite WASM, jeśli raporty będą zbyt wolne; Tauri Mobile zamiast Capacitor (nie znaleziono oficjalnej wtyczki kamery); wybór dostawcy auth.

## Do zrobienia
1. [ ] Wkleić rozmowę z AI o stacku i zweryfikować zgodność.
2. [ ] Odblokować artefakt szkicu i zmapować ekrany.
3. [ ] Szkielet monorepo (pnpm, Turborepo, tsconfig, lint, testy Vitest).
4. [ ] Pakiet `domain` z testami (grosze, bilans, blokada okresu).
5. [ ] Kontrakty repozytoriów + adapter IndexedDB.
