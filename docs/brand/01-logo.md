# Logo

Logo składa się ze **znaku** (trójkąt z gwiazdą) i **napisu** „atria” złożonego szeryfem i zamienionego na krzywe. Plik źródłowy: `LOGO ATRIA FINAL.ai` / `.svg` (artboard 1599 × 499). Wszystkie wymiary niżej podane są w jednostkach tego artboardu.

## Budowa znaku

- **Trójkąt z kontrastem kreski**, jak w literze szeryfowej: prawy bok gruby, lewy bok i podstawa cienkie (ok. 35 j.). Środek jest otwarty.
- **Gwiazda** czteroramienna o wklęsłych bokach, promień 62,5 j., środek w punkcie (166, 368). Leży w lewym dolnym rogu trójkąta, tam gdzie Atria leży w Trójkącie Południowym.
- **Okrągłe wycięcie.** Lewy bok i podstawa są ucięte jednym okręgiem o środku w środku gwiazdy i promieniu ok. 98 j. Przerwa między gwiazdą a trójkątem (ok. 35 j.) jest więc równa grubości cienkiego boku. To poświata gwiazdy: jej światło odsuwa trójkąt. Okrąg rymuje się z jedynym okrągłym elementem napisu, kropką nad „i”.
- **Odstęp znak–napis**: prawy róg podstawy trójkąta (x = 456) dzieli od brzuszka „a” ok. 45 j. To wyraźnie więcej niż odstęp między literami, dzięki czemu znak nie czyta się jak wielkie „A” („Aatria”).
- Gwiazda schodzi pod linię bazową napisu. To zamierzone wyjście poza linię, jak u okrągłych liter, i nie musi się z niczym zgadzać.

## Warianty

| Wariant | Plik | Tło |
| --- | --- | --- |
| Podstawowy | `atria-logo.svg` | jasne: `bg`, `surface`, biel |
| Na ciemne tło | `atria-logo-na-ciemne.svg` | `night`, ciemny motyw |
| Jednokolorowy granat | `atria-logo-granat.svg` | druk jednobarwny, dokumenty |
| Jednokolorowy biały | `atria-logo-biale.svg` | zdjęcia, gradient marki, okładki |
| Z podpisem fundacji | `atria-logo-by-beyond-space.svg` | duże formaty |
| Sam znak | `atria-symbol*.svg` | awatary, ikony, obok nazwy w UI |
| Ikona aplikacji | `atria-ikona-aplikacji.svg` | ekran główny, apple-touch-icon |

Gradient (`grad-1` → `grad-2` → `grad-3`, po przekątnej od lewego górnego rogu) ma tylko **znak**. Napis jest zawsze jednolity: `ink` na jasnym, `#EEF3FF` na ciemnym albo biały.

## Podpis „by Beyond Space”

- Złożony **Helvetica Neue** (Regular albo Medium), małymi literami, tak jak „atria”. Nie używamy fontu z logo Beyond Space: trzeci krój w jednym logo to za dużo.
- Wyrównany do prawej, optycznie do końca ogonka ostatniego „a”.
- Pod napisem, w stałym odstępie od linii bazowej równym grubości pnia „t”. Nie wyrównujemy go do czubka gwiazdy.
- Tylko przy szerokości logo od 320 px (ekran) lub 60 mm (druk). Mniejsze logo występuje bez podpisu.
- W pliku SVG podpis jest tekstem. Do druku zamień go na krzywe.

## Pole ochronne i minimalne rozmiary

- **Pole ochronne** wokół logo i samego znaku: szerokość gwiazdy (ok. 125 j., czyli mniej więcej 30% wysokości logo) z każdej strony. Nic nie wchodzi w to pole: tekst, krawędź karty, inne logo.
- **Minimum logo z napisem**: 120 px szerokości na ekranie, 25 mm w druku. Przy 80 px napis jest jeszcze czytelny, ale znak traci szczegóły.
- **Minimum samego znaku**: 24 px. Poniżej (favicon 16 px) gwiazda robi się kropką, a przerwa ma ok. 1 px. Na 16 px potrzebna jest uproszczona wersja: większa gwiazda i bez wycięcia. **Jeszcze jej nie ma, trzeba ją narysować.**

## Nie

- Nie składaj „atria” fontem: napis jest rysunkiem.
- Nie nakładaj gradientu na litery.
- Nie zmieniaj proporcji, nie obracaj, nie dodawaj obrysu ani cienia.
- Nie przesuwaj gwiazdy w inny róg i nie zmieniaj kształtu wycięcia: okrąg jest częścią znaku.
- Nie przybliżaj znaku do „a”.
- Nie stawiaj logo na niespokojnym zdjęciu bez przyciemnienia `night` (min. 60%).
- Nie używaj kolorów spoza palety. W jednym kolorze: tylko granat albo biel.
