# Atria

Atria – księgowość i rozliczanie dotacji dla NGO.

Stack i decyzje: [docs/DECISIONS.md](docs/DECISIONS.md) (Vite + React + TS, monorepo pnpm + Turborepo, Tauri i Capacitor później).

## Zawartość

- `brand/` – zasady marki Atria:
  - `BRAND.md` – skrót brandbooka (zasady dla kodu),
  - `tokens.json` – tokeny projektowe (kolory, typografia, odstępy, promienie, ruch),
  - `components.css` – podstawowe komponenty oparte na tokenach.

## Uruchomienie

Wymagania: Node 24 i pnpm.

```
pnpm install
pnpm dev        # demo na http://localhost:5173
pnpm verify     # granice pakietów, lint, typy, testy, build
pnpm e2e        # budowa i testy przeglądarkowe (wymaga zainstalowanego Chrome)
```

Aplikacja webowa: `apps/web`, logika: `packages/domain`, dane: `packages/data`, komponenty: `packages/ui`, teksty: `packages/i18n`.

## Wdrożenie dema

`pnpm build` tworzy statyczny katalog `apps/web/dist`. Router używa adresów z `#`, więc wystarczy dowolny hosting plików (także w podkatalogu), bez przekierowań na `index.html`. Można go sprawdzić lokalnie przez `pnpm --filter @atria/web preview`.

Dane demo są zapisywane wyłącznie w IndexedDB przeglądarki (nie ma serwera). Service worker (praca offline) działa tylko przez HTTPS lub na localhost. Nie wpisuj prawdziwych danych osobowych: to wersja demonstracyjna, kopię zapasową pobierzesz w Ustawieniach.
