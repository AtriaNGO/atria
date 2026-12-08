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

## Przegląd kadrowej (po poprawkach)
Naprawione: flaga praw autorskich i chorobowa tylko dla właściwego typu umowy; zwolnienie studenta tylko do 26 lat; godziny wymagane przy zleceniu (kontrola stawki minimalnej); PESEL z przyszłości odrzucany; delegacja ignoruje wartości ujemne.
Otwarte (do decyzji księgowej/kadrowej): narastający roczny limit ulgi dla młodych; wybór stawek po dacie (validFrom); przypomnienie o RUD przy dziele; klauzule i trzeci podpis dla małoletnich; lista 10 wymaganych dokumentów; numeracja delegacji wg maksimum i KM/; strefa czasowa domyślnych dat delegacji; roczny limit podstawy składek.

## Przeglądy UX, prezesa, wydania i dostępności (stan)
Naprawione: usunięcia z potwierdzeniem nazwą (osoby, wnioski, sprzęt, pisma); komunikat po nieudanym zapisie; lista zaległych faktur z filtrem i terminem w statusie; zakres przesunięć w formularzu; lazy loading tras; service worker z precache; README z uruchomieniem i wdrożeniem; ostatnia granica błędów; menu modalne (inert).
Otwarte: błędy pól przy opuszczeniu pola (onBlur) w części formularzy; budżet 7 pól w formularzu projektu i polecenia księgowania (kroki); przełączanie rodzaju dokumentu gubi wpisane pola; faktury sprzedaży bez terminu płatności (brak alertu o należnościach); skala tekstu 130% i rozmiary w px; układ kart tabel na 360 px nie sprawdzony w przeglądarce; ikony PNG dla PWA; logo SVG z brandbooka (do ręcznego pobrania); decyzja księgowej w pozycjach z M-ksiegowa-ngo.md.

## Ulga dla młodych: limit roczny (grudzień 2026)
Szkic stosował zwolnienie z PIT tylko gdy pojedynczy rachunek mieścił się w limicie. Teraz `calcPayroll` przyjmuje `youthUsed` (przychód już zwolniony w tym roku) i zwalnia z PIT tylko część mieszczącą się w rocznym limicie; resztę opodatkowuje jak zwykle. Suma `youthUsed` to rachunki UZ osoby w roku kalendarzowym do daty rachunku, z okresu gdy miała mniej niż 26 lat. Uproszczenie: nie uwzględniamy przychodów z innych źródeł osoby. Do potwierdzenia przez kadrową/księgową.

## 2026-12 · Nawigacja, formularze, pulpit (na wyraźną prośbę właściciela)
- **Stałe menu boczne od 900 px** (BRAND.md zakłada szufladę): właściciel wymaga, by menu nie chowało się na stałe. Poniżej 900 px zostaje szuflada. Stopka menu: przełącznik organizacji, dostępność, ustawienia (ikona zębatki).
- **Dodawanie rekordów w oknie na środku z krokami** (`Wizard`: 3–4 pola na krok, ostatni krok to podsumowanie i zapis) zamiast panelu bocznego. `Sheet` zostaje do prostych edycji i przesunięć.
- **Numeracja automatyczna** dokumentów, pism, wzorów i wyposażenia z możliwością ręcznej zmiany. Wyjątek: numer faktury zakupu (FZ) wpisuje się ręcznie, bo nadaje go sprzedawca.
- **Pulpit:** KPI, wykres przychodów i kosztów (SVG, z tabelą jako alternatywą i odczytem po fokusie klawiaturą), terminarz skrócony, wykorzystanie dotacji (pasek z markerem upływu czasu, wg wzorca „bullet chart” z ui-ux-pro-max). Gradient tylko na paskach postępu.
- **shadcn/ui nie został wdrożony:** wymaga Tailwind i `components.json`, a Atria ma własne tokeny z brandbooka (CSS). Wzorce (Field, Empty, Progress, Dialog) są odwzorowane we własnych komponentach `@atria/ui`.

## Darowizny, kadry i delegacje w ewidencji uproszczonej (UEPiK)
- **Szkic:** moduły zakładały pełne księgi (konto 701-02, dowód UZ z dekretem, PK delegacji na 234).
- **Atria:** działają w obu trybach (plan M6.3). W UEPiK przychód oznaczony „To darowizna” trafia do rejestru darowizn. Rachunek do umowy i rozliczenie delegacji tworzą wpis kosztu uzyskania przychodu (kol. 11) na kwotę brutto rachunku lub delegacji, bez dekretów. Składki ZUS płatnika ujmuje się osobnym wpisem kosztu przy ich zapłacie.
- **Do potwierdzenia przez księgową (M9.6):** ujęcie składek płatnika i kolumna przychodu dla darowizn (domyślnie kol. 7, działalność nieodpłatna).
