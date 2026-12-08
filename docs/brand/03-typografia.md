# Typografia

Trzy kroje, każdy z jedną rolą.

| Krój | Rola | Skąd |
| --- | --- | --- |
| **Ledger** 400 | nagłówki sekcji, menu, tytuły kart: głos marki | `fonts/ledger.woff2` (podzbiór łaciński z polskimi znakami), licencja SIL OFL, autor Denis Masharov |
| **Helvetica Neue** 400/500/600/700 | cała reszta: hasła display, tekst, interfejs, przyciski | systemowa; w zapasie Helvetica, Arial |
| **JetBrains Mono** 400 | numery dokumentów, daty i kwoty w podglądach aplikacji | Google Fonts |

Napis w logo to rysunek (krzywe), a nie font: nie odtwarzaj go Ledgerem.

## Skala

Rozmiary na stronie płyną z szerokością ekranu (`clamp`). W tokenach są wartości maksymalne, a w opisie każdego stylu jest pełna formuła.

- **Szeryf:** `serif-final` 78, `serif-section` 64, `serif-menu` 40, `serif-card` 22. Zawsze waga 400, światło −0,015 do −0,025 em.
- **Grotesk:** `display` 104, `h1` 68, `h2-pillar` 46. Waga 700, światło −0,028 do −0,032 em, interlinia 1,02–1,06. Tekst: `lead` 18, `body` 16/1,55, `small` 15, `button` 15/600, `label` 13/500.
- **Mono:** `code` 12. Tylko dane, nigdy dekoracja.

## Zasady

- Nagłówki mają `text-wrap: balance` i najwyżej trzy linie. Lead ma najwyżej ok. 46 znaków w wierszu, tekst ciągły do 70.
- **Zdaniowa wielkość liter** wszędzie, także w etykietach i przyciskach. Żadnych wersalików z rozstrzeleniem ani mono-nadtytułów w stylu „[03] AGENT AI”.
- Hasło display może mieć jedno słowo w gradiencie marki (`background-clip: text`), najwyżej raz na stronę. Druga część zdania może być przygaszona do `ink-3`, jak w „Atria: księgowość i rozliczanie dotacji dla NGO”.
- Polska typografia: cudzysłowy „…”, półpauza ze spacjami ( – ), minus typograficzny (−) w kwotach, spacja tysięcy w liczbach (64 200 zł), twarda spacja przed „zł” i po jednoliterowych spójnikach na końcu wiersza.
- Liczby w tabelach i kolumnach: `font-variant-numeric: tabular-nums`, wyrównane do prawej.
