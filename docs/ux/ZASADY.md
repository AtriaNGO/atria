# Zasady UX Atria

Wydzielone z planu MVP. Obowiązują w każdym module. Marka: `brand/BRAND.md`.

## Persony użytkowników (dla kogo projektujemy)
| Persona | Kim jest | Cele | Jak często | Słownik | Urządzenie |
|---|---|---|---|---|---|
| **Prezes zarządu** (główna) | Nie jest księgowym, działa społecznie, ma mało czasu | Wiedzieć, co zapłacić i podpisać; nie przegapić terminu; rozliczyć dotację | Kilka razy w tygodniu, krótko | Język potoczny: faktura, przelew, dotacja | Laptop, często telefon |
| **Skarbnik / członek zarządu** | Zna podstawy finansów organizacji | Wprowadzić dokumenty, opisać faktury, pilnować budżetu projektu | Co tydzień, dłuższe sesje | Zna „pozycję budżetu”, „wkład własny” | Laptop |
| **Koordynator projektu** | Prowadzi projekt grantowy | Budżet, wskaźniki, uczestnicy, sprawozdanie | W trakcie projektu często | Język grantodawcy | Laptop, telefon na zajęciach |
| **Księgowa (zewnętrzna)** | Profesjonalistka | Sprawdzić dekrety, ZOiS, zamknąć rok, sprawozdanie | Co miesiąc i na koniec roku | Wn/Ma, konta, RZiS | Duży ekran, klawiatura |

Wniosek projektowy: domyślny widok mówi językiem prezesa, a warstwa księgowa (dekret, konta) jest zawsze dostępna jednym kliknięciem dla księgowej.


## Zasady UX (mierzalne, obowiązują w każdym module)

### 5.1 Struktura ekranu
- Jedno główne działanie na ekran (przycisk akcentowy), najwyżej dwa przyciski obok siebie; reszta w menu „Więcej”.
- Jedna „gwiazda” na ekran (gradient/szkło tylko raz, zgodnie z marką).
- Lista → szczegół → edycja. Edycja w szufladzie lub na osobnej stronie, **bez zastępowania otwartego okna innym** (w szkicu „Zaksięguj” zamyka rachunek i gubi zmiany). Niezapisany formularz zawsze zachowuje wersję roboczą.
- Każdy widok ma trzy stany: ładowanie, pusty (z jednym działaniem „co teraz”), błąd (słowami, z wyjściem).
- Działa od 360 px szerokości; cele dotyku ≥ 44×44 px; tabele na telefonie zamieniają się w listę kart z 3–4 najważniejszymi polami.

### 5.2 Formularze
- **Budżet pól:** najwyżej 7 widocznych pól na krok. Dłuższe formularze dzielimy na kroki lub chowamy rzadkie pola pod „Więcej szczegółów”.
- Etykieta nad polem, pole 16 px, podpowiedź pod etykietą, błąd słowami pod polem w `bad` w chwili opuszczenia pola (nie dopiero po „Zapisz”).
- Sensowne wartości domyślne i **jawne** domyślne: żadnych ukrytych znaczeń pustego pola (w szkicu puste „Opłacono z dotacji” = cała kwota). Pokazujemy wartość i pozwalamy ją zmienić.
- Pola warunkowe pojawiają się w miejscu, bez przeskoku układu; pola wymagane oznaczone i faktycznie sprawdzane.
- Kwoty: wpis z przecinkiem, wyrównanie do prawej, mono, format `64 200,00 zł`. Daty: wybór z kalendarza i wpis ręczny.
- Ostrzeżenia (nie blokują) są oddzielone od błędów (blokują) i stoją przy polu, którego dotyczą.

### 5.3 Język
- Na „ty”, krótkie zdania, przyciski mówią, co się stanie („Zaksięguj fakturę”, „Zapłać”).
- **Najpierw zwykłe słowo, potem termin księgowy:** „Obroty i salda (ZOiS)”, „Bilans otwarcia – stany kont na 1 stycznia”. Kody kont jako uzupełnienie, nigdy jako jedyna etykieta („Do zapłaty”, nie „202”).
- Słownik pojęć w `packages/i18n` z dymkiem objaśnienia przy pierwszym użyciu (dekret, Wn/Ma, konto analityczne, koszt niekwalifikowany, wkład własny).
- Typografia polska z `BRAND.md`; bez wykrzykników i emoji.

### 5.4 Bezpieczeństwo działań
- Cofnij zamiast „Na pewno?” tam, gdzie to możliwe (usunięcie → toast „Cofnij”).
- Działania nieodwracalne lub masowe (przenumerowanie roku, zamknięcie roku, wczytanie kopii, usunięcie rachunku z dowodem) mają **podgląd skutków** i potwierdzenie słowem działania.
- Usunięcie powiązanych danych jest blokowane z wyjaśnieniem i linkiem do powiązań.
- Zasady „edytuj/usuń” jednolite we wszystkich modułach.

### 5.5 Szablon specyfikacji modułu (`docs/ux/<moduł>.md`)
Cel użytkownika → główne działanie → ekrany i nawigacja → pola (wymagane / opcjonalne / warunkowe, z budżetem pól) → reguły i ostrzeżenia (z dodatku B/C) → stany → teksty PL (etykiety, błędy, puste stany) → widok telefonu → kryteria akceptacji (mierzalne) → mapowanie na wiersze macierzy śledzenia.

### 5.6 Nawigacja (pasek u góry + szuflada)
Pasek: menu po lewej, „atria” w środku, ustawienia po prawej; w pasku nazwa organizacji i rok obrotowy (przełącznik roku). Szuflada z grupami (Ledger), panel dostępności na dole:
- **Start:** Pulpit · Terminy
- **Księgowość:** Dokumenty księgowe · Rozrachunki · Dziennik · Obroty i salda · Wynik i zamknięcie roku · Sprawozdanie roczne · Plan kont
- **Dotacje:** Projekty · Wnioski grantowe · Wkład własny · Darowizny
- **Ludzie:** Kadry i umowy · Delegacje i kilometrówka
- **Organizacja:** Pisma · Wzory i dokumenty · Wyposażenie
- **Ustawienia** (z kopią zapasową i „Dostosuj menu i pulpit”)
W trybie UEPiK grupa „Księgowość” pokazuje pozycje właściwe dla tej ewidencji (bez Dziennika, ZOiS i Planu kont).

### 5.7 Kluczowe przeprojektowania względem szkicu
| Problem w szkicu | Rozwiązanie |
|---|---|
| Formularz dowodu ma 15–24 pól naraz (wyciąg > 40) | Kroki: 1) rodzaj, 2) dane podstawowe (≤ 7 pól), 3) projekt i podział, 4) podgląd księgowania. Daty zatwierdzeń i załączniki pod „Więcej”. Wyciąg: lista operacji, każda edytowana w wierszu |
| „Edytuj dekret ręcznie” po cichu zmienia tryb | Podgląd księgowania zawsze widoczny; „Zmień księgowanie” to świadomy tryb z oznaczeniem „ręczne” i możliwością powrotu |
| „Opłacono od razu?” grozi podwójnym księgowaniem | Pytanie „Czy już zapłacone?” z wyjaśnieniem i wykrywaniem duplikatu przy wyciągu |
| Błędy dopiero po „Zaksięguj”, na dole arkusza | Walidacja przy polu + podsumowanie nad przyciskiem |
| Formularz osoby do ~32 pól, ryzykowne domyślne (student, bez ZUS) | Kroki: dane → rola → składki (pytania w zwykłym języku) → dokumenty. Neutralne domyślne, brak PESEL = wyraźna blokada naliczeń |
| 10 surowych pól nadpisań w rachunku | Wyliczenie tylko do odczytu + „Popraw wyliczenie” z przywróceniem wartości |
| Pulpit przeładowany (5 liczb + 6 sekcji) | Pulpit prezesa: „Do zrobienia teraz” (terminy, do zapłaty, do sprawdzenia) jako jedna lista priorytetów + 4 liczby; reszta w „Dostosuj” |
| Menu 19 pozycji w bocznym pasku, etykiety „ZOiS”, „201/202” | Szuflada z 5 grupami, nazwy słowne |
| Kilometrówka: przejazdy w polu tekstowym „data – trasa – cel – km” | Tabela przejazdów z wierszami |
| Zakładka „Rachunki” bez przycisku tworzenia | „Wystaw rachunek” z wyborem umowy |

