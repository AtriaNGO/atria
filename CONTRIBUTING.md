# Współpraca przy Atrii

Szczegóły stacku i decyzji: [docs/DECISIONS.md](docs/DECISIONS.md). Zasady marki: [brand/BRAND.md](brand/BRAND.md).

## Start

```powershell
pnpm install
pnpm dev
```

## Przed pull requestem

```powershell
pnpm verify
```

Uruchamia kontrolę granic pakietów, typy, testy i build – to samo robi CI.

## Zasady

- Gałąź od `main`, jeden temat na PR, małe PR-y.
- Commity po polsku, w trybie rozkazującym („Dodaj…”, „Napraw…”).
- Tokeny marki zamiast hex; ikony tylko Lucide.
- Kwoty jako liczby całkowite w groszach; teksty przez i18n (PL i EN).
- Zmiana kierunku = wpis w `docs/DECISIONS.md` lub nowy ADR w `docs/adr/`.
