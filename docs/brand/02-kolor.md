# Kolor

Paleta **Głęboki ocean**: nocne niebo, na którym świeci Atria. Baza jest prawie bezbarwna (granatowa biel w dzień, głęboki granat w nocy), a kolor marki to jeden gradient i jeden akcent. Każdy token ma wartość dla motywu jasnego i ciemnego. Nazwy i role są w `tokens.json`.

## Role

| Rola | Jasny | Ciemny | Do czego |
| --- | --- | --- | --- |
| `bg` | `#F3F6FC` | `#040B2A` | tło |
| `surface` | `#FFFFFF` | `#0B1640` | karty, panele, pola |
| `surface-2` | `#EAF0FA` | `#111F52` | druga warstwa w kartach |
| `ink` | `#071233` | `#EEF3FF` | tekst główny, przycisk główny |
| `ink-2` | `#4A5575` | `#A6B3DA` | tekst pomocniczy |
| `ink-3` | `#5A6585` | `#8F9DC8` | podpisy, metadane |
| `accent` | `#1F55F0` | `#7FAAFF` | linki, ikony, fokus, przycisk akcentowy |
| `accent-soft` / `-ink` | `#DCEBFF` / `#0A2A80` | `#12245E` / `#8FE8FF` | wyróżnienia, plakietki |
| `line` / `line-2` | `#DCE3F0` / `#7F8CAA` | `#1F2D63` / `#5C70AA` | podziały / obrys kontrolek |

Stany: `ok`, `warn`, `bad`, każdy z tłem `*-soft`. Stan zawsze jest też napisany słowami, nigdy tylko kolorem.

## Gradient marki

`grad-1` → `grad-2` → `grad-3`: w dzień cyjan `#00B8F5` → elektryczny błękit `#2F6BFF` → głęboki granat `#1A2A9E`, w nocy `#7FE3FF` → `#4F86FF` → `#7A6CFF`.

- Interpolujemy w **OKLCH**, żeby środek nie szarzał: `linear-gradient(135deg in oklch, var(--grad-1), var(--grad-2), var(--grad-3))`. W SVG rozpisujemy 7 przystanków wyliczonych w OKLCH (tak powstały pliki logo).
- **Gdzie wolno:** znak logo; wypełnienie postępu (budżet, harmonogram, przesyłanie); kafel ikony aplikacji; tło okładek i sekcji wejściowej; najwyżej jedno słowo w haśle display na stronę.
- **Gdzie nie:** tekst ciągły, przyciski, tła kart, ikony w interfejsie, wykresy z wieloma seriami (tam `ink`, `grad-2`, `grad-1` jako osobne pełne kolory).

## Okładka i noc

Duże powierzchnie (okładki, sekcja końcowa, ekran ładowania, posty) są **nocne w obu motywach**: tło `night` `#040B2A` i trzy warstwy radialnej poświaty, z delikatnym ziarnem nałożonym w trybie *overlay* (ok. 35%):

```css
background:
  radial-gradient(circle at 10% 90%, #00C2FF 0, #00C2FF00 55%),
  radial-gradient(circle at 50% 45%, #2F6BFF 0, #2F6BFF00 60%),
  radial-gradient(circle at 95% 5%,  #5B3BFF 0, #5B3BFF00 45%),
  #040B2A;
```

Na tym tle logo jest białe (`atria-logo-biale.svg`). Fiolet (`glow-violet`) to tylko poświata w rogu, nigdy duża plama.

## Kontrast (WCAG 2.1)

Sprawdzone w obu motywach. Tekst co najmniej 4,5:1, obrysy kontrolek i grafika co najmniej 3:1.

| Para | Jasny | Ciemny |
| --- | --- | --- |
| `ink` na `bg` | 17,0 | 17,4 |
| `ink-2` na `surface` | 7,4 | 8,4 |
| `ink-3` na `surface-2` | 5,0 | 5,8 |
| `accent` na `surface` | 5,8 | 7,6 |
| `on-accent` na `accent` | 5,8 | 8,4 |
| `accent-soft-ink` na `accent-soft` | 10,5 | 10,5 |
| `ok` / `warn` / `bad` na swoim `*-soft` | 5,1 / 6,1 / 5,7 | 6,9 / 9,2 / 7,0 |
| `line-2` na `surface` (obrys kontrolki) | 3,4 | 3,6 |
| najmocniejszy ton gradientu na `surface` | 11,2 | 11,9 |

W trybie **wysokiego kontrastu** `ink-2` i `ink-3` stają się `ink`, linie mają kolor `ink`, a szkło traci przezroczystość. W trybie **odwróconych kolorów** strona odwraca się z zachowaniem odcienia (`invert(1) hue-rotate(180deg)`), więc błękity zostają błękitne.
