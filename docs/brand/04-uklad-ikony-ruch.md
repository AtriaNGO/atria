# Układ, ikony i ruch

## Układ

- **Kolumna centralna:** treść do `container` (1280 px), margines boczny `max(48px, (100vw − 1280px) / 2)`. Na telefonie margines 16–18 px.
- **Sekcje:** pionowy padding `section` (130 px na komputerze, ok. połowy na telefonie). Nagłówek sekcji do 760 px szerokości, odstęp do treści `space-6` (40 px).
- **Nawigacja:** pasek u góry, wyśrodkowany: menu po lewej, napis „atria” w środku, ustawienia po prawej. Menu to szuflada wysuwana z lewej (strona odsuwa się w prawo), z pozycjami złożonymi Ledgerem. Nie ma bocznego paska nawigacji.
- **Karty:** `surface` z obrysem `line`, promień `radius-lg` lub `radius-xl`, padding `space-5`. Panele i ramy ekranów mają `radius-2xl`. Promienie zagnieżdżone są koncentryczne: wewnętrzny = zewnętrzny − padding.
- **Cienie:** prawie żadne. Poziomy odróżniamy tłem (`bg` → `surface` → `surface-2`) i obrysem. Duży cień (`shadow-float`) ma tylko szkło unoszące się nad sceną.

## Szkło i scena 3D

Wejście na stronę to krótka opowieść: chaos (wielu ludzi, wiele programów) → „A co, gdyby…?” → karty zbiegają się do środka → w środku rośnie szklany trójkąt → Atria. Scenę rysuje WebGL (Three.js).

- Szkło ma wyglądać jak **prawdziwe szkło**: załamuje i zniekształca to, co jest za nim. Nie mleczny plastik, nie neon.
- Bez WebGL strona działa dalej, ze statycznym znakiem w SVG.
- Na telefonie scena 3D żyje tylko na pierwszym ekranie i przewija się razem z nim. Przypięte płótno WebGL nie nadąża za przewijaniem na iOS.
- Przy przejściu na nowy znak szklany element sceny powinien przyjąć kształt nowego trójkąta z gwiazdą.

## Ikony

- Tylko **Lucide** (licencja ISC): obrys 2 px, zaokrąglone końce i narożniki, rozmiar dopasowany do tekstu (1,05 em) albo 16–24 px.
- Nigdy znaki Unicode zamiast ikon (strzałki, ptaszki): na iPhonie zamieniają się w emoji. Nigdy emoji.
- Ikona dekoracyjna ma `aria-hidden="true"`. Ikona jako jedyna treść przycisku potrzebuje `aria-label`.
- Kolor: `accent` w treści, `currentColor` w przyciskach.

## Ruch

- **Krzywe:** `ease` (domyślna), `spring` (przyciski, przełączniki, etykiety: lekkie przeregulowanie), `curtain` (szuflada menu, kurtyna ekranu ładowania).
- **Czasy:** `dur-fast` 200 ms (kolory), `dur-base` 350 ms (kontrolki), `dur-slow` 600 ms (zmiana motywu, wejścia sekcji).
- Animacje wejścia mają **własny zegar**: każdy ruch przewijania uruchamia następny krok. Nigdy nie przypinamy animacji do paska przewijania, bo wtedy zacina się razem z nim.
- Potwierdzenie zmiany: krótki „puls” kontrolki (ściśnięcie do 88%, sprężyste odbicie, 420 ms).
- Przy `prefers-reduced-motion` animacje skracają się do zera. Przełącznik „Wstrzymaj animacje” zatrzymuje wszystko na stronie (WCAG 2.2.2) i jest domyślnie włączony przy ograniczonym ruchu.
