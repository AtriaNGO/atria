# Odstępstwa od szkicu

| Data | Obszar | Szkic | Atria | Powód |
|---|---|---|---|---|
| 2026-12-08 | Dokument księgowy | PESEL kopiowany do pola NIP | NIP i PESEL rozdzielone | błąd szkicu |
| 2026-12-08 | Kadry | brak daty urodzenia = dorosły (wiek 99) | brak daty blokuje naliczenia | błąd szkicu |
| 2026-12-08 | Opiekun małoletniego | gwiazdka bez walidacji | wymagane i sprawdzane | błąd szkicu |

## Logo jako tekst (do czasu pobrania SVG)
- **Odstępstwo:** napis „atria” w pasku górnym jest złożony fontem Ledger, a BRAND.md wymaga rysunku logo (SVG).
- **Powód:** SVG trzeba ręcznie pobrać z artefaktu z brandbookiem do `public/brand/`; nie jest dostępny w repozytorium.
- **Zamknięcie:** po dodaniu pliku zamienić `.brand` w `App.tsx` na obraz z `aria-label="Atria, strona główna"`.

## Rozmiar tekstu przez `zoom`
- Panel dostępności skaluje cały interfejs przez `html { zoom }` (115% i 130%), bo rozmiary w komponentach są w px. Docelowo przejść na rem i `--text-scale`.

## Parity ze szkicem (tools/parity)
- Testy `packages/domain/src/parity.test.ts` porównują nasz rachunek (składki, PIT, netto), delegacje i zakres przesunięć ze złotymi wynikami szkicu (`docs/parity/golden.json`, generowane `node tools/parity/gen.mjs`).
- Poprawka silnika wykryta przez parity: koszty uzyskania 20% liczymy od przychodu pomniejszonego o składki społeczne pracownika (jak w szkicu i w praktyce płacowej), nie od pełnego brutto.

## Otwarte uwagi z przeglądu księgowej (docs/reviews/M-ksiegowa-ngo.md)
Naprawione: rozliczenie delegacji jest teraz „Do zapłaty” i po wypłacie księguje Wn 234 / Ma konto bankowe.
Świadomie otwarte do decyzji księgowej przed pilotażem (demo oznaczone „do weryfikacji księgowej”):
- Układ RZiS i bilansu odwzorowuje szkic, nie pełny załącznik 6 do ustawy o rachunkowości (brak kosztów ogólnego zarządu, finansowych, rozdziału działalności nieodpłatnej, odpłatnej i gospodarczej).
- Wynik roku zostaje na 860 bez przeniesienia po zatwierdzeniu (konto 800).
- Brak amortyzacji, VAT i kontroli salda wyciągu i kasy.
- Próg środka trwałego 3 500 zł (podatkowo od 2018 obowiązuje 10 000 zł, do potwierdzenia) i stawki 2026 pochodzą ze szkicu.
- Ulga dla młodych liczona od pojedynczego rachunku, a limit jest roczny; KUP 50% bez limitu rocznego.
