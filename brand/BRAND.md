# Marka Atria – zasady dla kodu (skrót brandbooka)

Źródło: artefakt „THE COMPLETE ATRIA BRANDBOOK” (grudzień 2026). Wartości: `tokens.json`, komponenty: `components.css`.
Zawsze odwołuj się do tokenu (`var(--ink)`), nigdy nie wklejaj hex wprost.

## Zasady
1. **Porządek, nie efekt.** Każdy ekran prowadzi do jednej rzeczy do zrobienia. Ozdoba tylko tam, gdzie nic nie trzeba robić.
2. **Jedna gwiazda na ekran.** Gradient marki i szkło – oszczędnie, w jednym miejscu.
3. **Szeryf na nazwy, grotesk na pracę.** Ledger 400: nagłówki sekcji, menu, tytuły kart. Helvetica Neue: wszystko inne. JetBrains Mono: tylko numery dokumentów, daty, kwoty.
4. **Dostępność to nie tryb.** WCAG 2.1 AA w obu motywach.
5. **Prawdziwe przykłady**, oznaczone jako „Przykład”.

## Kolor
- Role w `tokens.json`, motyw jasny i ciemny. Stan (ok/warn/bad) zawsze też słowem.
- Gradient `grad-1 → grad-2 → grad-3`, `linear-gradient(135deg in oklch, …)`. **Tylko**: znak logo, paski postępu, kafel ikony, okładki/sekcja wejściowa, max jedno słowo w haśle display. **Nigdy**: tekst ciągły, przyciski, tła kart, ikony UI.
- Okładki/ekran ładowania nocne w obu motywach: `night` + 3 radialne poświaty (cyan 10% 90%, blue 50% 45%, violet 95% 5%).
- Wysoki kontrast: ink-2/ink-3 → ink, linie ink, szkło bez przezroczystości. Odwrócone kolory: `invert(1) hue-rotate(180deg)`.

## Typografia
- Zdaniowa wielkość liter wszędzie. Żadnych wersalików z rozstrzeleniem ani mono-nadtytułów „[03] AGENT AI”.
- Nagłówki `text-wrap: balance`, max 3 linie. Lead ≤ ~46 znaków/wiersz, tekst ≤ 70.
- Polska typografia: „…”, półpauza ze spacjami ( – ), minus (−) w kwotach, spacja tysięcy (64 200 zł), twarda spacja przed „zł”.
- Liczby w tabelach: `tabular-nums`, do prawej.

## Układ
- Kontener 1280 px, margines `max(48px, (100vw − 1280px)/2)`, na telefonie 16–18 px. Padding sekcji 130 px (telefon ~połowa).
- **Nawigacja: pasek u góry** – menu po lewej, „atria” w środku, ustawienia po prawej. Menu = szuflada z lewej (strona odsuwa się w prawo), pozycje Ledgerem. **Brak bocznego paska.**
- Karty: `surface` + obrys `line`, `radius-lg/xl`, padding `space-5`. Panele `radius-2xl`. Promienie koncentryczne.
- Cienie prawie żadne; poziomy tłem bg → surface → surface-2. `shadow-float` tylko dla szkła.

## Ikony i ruch
- Tylko **Lucide** (2 px, zaokrąglone), 1,05 em lub 16–24 px. Nigdy Unicode/emoji jako ikony. Dekoracyjne `aria-hidden`, ikona-jedyna-treść ma `aria-label`.
- Krzywe: ease, spring (kontrolki), curtain (szuflada). Czasy 200/350/600 ms.
- Wejścia z własnym zegarem, nigdy przypięte do scrolla. Puls potwierdzenia: 88%, 420 ms.
- `prefers-reduced-motion` → 0; przełącznik „Wstrzymaj animacje”.

## Dostępność (panel ustawień na dole menu, zapamiętany na urządzeniu)
Język PL/EN · Motyw Auto/Jasny/Ciemny · Rozmiar tekstu 100/115/130% · Wysoki kontrast · Odwrócone kolory · Podkreślone linki · Większe odstępy (WCAG 1.4.12) · Wstrzymaj animacje · Przywróć domyślne.
- Cele ≥ 44×44 px. Fokus: 2 px `accent`, offset 3 px, `radius-sm`.
- Link „Przejdź do treści” na początku.
- Link w nowej karcie: ikona arrow-up-right + „(otwiera się w nowej karcie)” dla czytników.
- Formularze: etykieta nad polem, pole 16 px, błąd słowami pod polem w `bad`.

## Komponenty
- Przycisk 46 px, `radius-md`: główny (`ink`), akcentowy (`accent`, akcje w aplikacji), obrysowy. Nie: gradient, pigułka, >2 przyciski obok siebie.
- Plakietka (Badge) tylko dla statusu: info/ok/warn/bad, `radius-xs`.
- Karta dotacji: tytuł Ledger 22 px, zdanie stanu ink-2, pasek w gradiencie z `aria-label`, kwoty mono ink-3.
- Switch 38×22, promień 7 px (nie pigułka). SegmentedControl na 2–3 opcje.

## Język
Na „ty”, krótkie zdania, prawdziwe słowa z księgowości NGO (dekret, plan kont, transza, pozycja budżetu, wkład własny). Przyciski mówią, co się stanie („Opisz faktury”). Bez „rewolucji”, „magii AI”, wykrzykników, emoji. Nigdy „dla małych NGO” – Atria jest dla NGO każdej wielkości. Daty: 31 stycznia 2027, 03.03; kwoty 64 200,00 zł; numery FV/312/2027.

## Czego nie robimy
Pigułki z kropką w gradiencie · mono-nadtytuły wersalikami · boczny pasek · szkło jak mleczny plastik/neon · animacje przypięte do scrolla · Unicode/emoji jako ikony · gradient na tekście/przyciskach/tłach kart · fioletowe plamy · font Beyond Space w logo · „dla małych organizacji” · wymyślone opinie i liczby.

## Logo
Napis „atria” to rysunek (krzywe), nie font – nie składaj go Ledgerem. Pliki SVG są w grupie zasobów „Logo” brandbooka (trzeba je pobrać ręcznie z artefaktu do `public/brand/`). Gradient tylko na znaku. Min. 120 px szerokości, sam znak min. 24 px.
