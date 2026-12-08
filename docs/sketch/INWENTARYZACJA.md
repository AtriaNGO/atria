# Inwentaryzacja szkicu i kryteria akceptacji

Źródło: `docs/sketch/ksiegi-ngo-demo.html`. Reguły poniżej opisują zachowanie szkicu; odstępstwa zapisujemy w `docs/DEVIATIONS.md`.

## Dodatek A · Macierz śledzenia (szkic → zadanie)
| Element szkicu | Zadanie | Status |
|---|---|---|
| Pulpit (5 liczb, terminy, do zapłaty, nowy dokument, do sprawdzenia, miesiące, jak nadrobić rok) | M5.2, M5.3 | zmienione (lista priorytetów) |
| Terminy + własny termin | M5.1 | zostaje |
| Dokumenty (lista, filtry, formularz 7 rodzajów) | M3.1–M3.3 | zmienione (kroki) |
| Załączniki i podgląd plików | M2.3 | zostaje |
| Opis dokumentu + eksport | M3.4 | zostaje |
| Dziennik, ZOiS, kartoteka konta, CSV | M3.6 | zostaje |
| Wynik i zamknięcie roku | M3.7 | zmienione (podgląd, ponowne otwarcie) |
| Sprawozdanie roczne (bilans, informacja dodatkowa, uchwała, CIT) | M8.3 | zostaje |
| Rozrachunki + kontrahenci | M3.5 | zostaje (nazwa kontrahenta edytowalna) |
| Darowizny + potwierdzenie | M5.4 | zostaje |
| Projekty (lista, 4 zakładki, formularz, przesunięcia, historia) | M4.1–M4.3 | zmienione (kroki) |
| Wskaźniki, uczestnicy, obecność, dokumenty do sprawozdania | M4.4, M4.5 | zostaje |
| Flaga „sprawdzony” przy projekcie wpisanym przez AI | – | odpada (brak AI) |
| Wzór opisu od grantodawcy | M4.6 | zmienione (edycja ręczna) |
| Wnioski grantowe | M4.7 | zostaje |
| Wkład własny | M4.8 | zostaje |
| Pisma (rejestr, przychodzące) | M8.1 | zostaje |
| Edytor dokumentów, papier firmowy | M8.2 | zostaje |
| Kadry: osoby, umowy, rachunki, ZUS i PIT, parametry, uchwały | M7.1–M7.6 | zmienione (kroki, bezpieczne domyślne) |
| Delegacje i kilometrówka, stawki | M7.7 | zmienione (tabela przejazdów) |
| Wyposażenie | M7.8 | zostaje |
| Plan kont | M3.8 | zostaje |
| Ustawienia: jednostka, VAT, numeracja, osoby w opisie, kopia | M2.7, M2.4 | zostaje |
| Ustawienie „czym się zajmuje organizacja (dla pism AI)” | – | odpada |
| Przełącznik roku obrotowego | M0.4, M1.6 | zostaje (w pasku) |
| Dostosuj menu i pulpit | M2.7 | zostaje |
| Motyw auto/jasny/ciemny | M2.8 | rozszerzone (panel dostępności) |
| Bramka hasła | – | odpada (bez logowania) |
| Wyczyść dane demo | M2.6 | zostaje |
| AI: faktura ze skanu | M3.1 | odpada; ścieżka ręczna „Nowy dokument” |
| AI: import wyciągu | M3.2 | odpada; ręczne operacje (import CSV do rozważenia po v1) |
| AI: pismo z Claude, „Odpowiedz z Claude”, „Popraw” | M8.1, M8.2 | odpada; pismo we wzorze edytora |
| AI: wskaźniki z umowy, wzór do szablonu | M4.4, M4.6 | odpada; wpis ręczny |
| Tryb UEPiK | M6 | nowe (brak w szkicu) |
| Onboarding, przełączanie organizacji, EN, panel dostępności | M2 | nowe |


## Dodatek B · Reguły rdzenia i dotacji (kryteria akceptacji)
**Dekrety:** FZ: Wn koszt / Ma 202 (wiersz na część podziału); opłacona: Wn 202 / Ma konto zapłaty. FS: Wn 201 / Ma przychód; opłacona: Wn konto / Ma 201. UZ: Wn koszt / Ma 230 brutto; 230/227 ZUS pracownika; 230/226 PIT; Wn koszt / Ma 227 ZUS płatnika; opłacona: 230 / konto netto. WB/RK: wiersz na operację, wpływ: Wn środki / Ma konto, wypływ odwrotnie. Zerowe kwoty pomijane.
**Operacje (14):** zapłata faktury (202), wypłata z umowy (230), wpływ za fakturę (201), dotacja (740, projekt), darowizna (701-02), ZUS (227), PIT (226), opłata bankowa (402-02), odsetki (755), wydatek bez faktury (401-01, projekt i pozycja), zwrot dotacji (740), wypłata do kasy i wpłata z kasy (100, tylko wyciąg), inna (konto i kierunek do wyboru).
**Numeracja:** ciągła `nr/RRRR`, miesięczna `nr/MM/RRRR` (zalecana), wg rodzaju `TYP/nr/RRRR`; następny = najwyższy w kluczu + 1; przenumerowanie wg daty, BO pierwszy.
**Błędy blokujące:** brak daty księgowania; data poza rokiem obrotowym; numer pusty lub użyty; brak kontrahenta lub numeru faktury (FZ/FS/UZ); pusty dekret; kwota ≤ 0 lub niepoprawna; brak konta Wn/Ma lub te same konta; potrącenia > brutto; części podziału bez pozycji, o sumie różnej od kwoty, z dotacją > części.
**Ostrzeżenia:** BO z niezerowym kontem technicznym; koszt > 1 500 zł i > 3 500 zł (środek trwały); powtórzona pozycja w podziale; przekroczenie pozycji budżetu (ponad zakres: niekwalifikowane; w zakresie: wymaga przesunięcia); projekt bez pozycji; operacja bez dokumentu do rozliczenia lub kwota > pozostało; dotacja bez projektu; data księgowania < daty wystawienia; zapłata z innego rachunku niż projektowy; miesiąc w numerze ≠ miesiąc daty; zatwierdzenie przed sprawdzeniem; koszt członka zarządu; zapłata poza okresem projektu.
**Budżet:** zakres pozycji d = ⌊plan × % / 100⌋; tryb „zmiana”: [plan − d, plan + d]; tryb „zwiększenie”: [0, plan + d]; suma po przesunięciach = suma planu; nie mniej niż już wydano. Stany pozycji: „ponad limit – potrzebny aneks”, „w ramach przesunięcia”, „po przesunięciu”.
**Wskaźniki:** domyślny próg 80%; stany: brak wartości, zrealizowany, powyżej minimum, poniżej minimum po zakończeniu (ryzyko zwrotu), zagrożony (> 50% czasu i realizacja < 60% upływu czasu), w trakcie.
**RZiS:** A1 700/701/702/740; A2 710; A3 720/799; B1 401-01; B2 401-02; B3 404/405/inne 40x; G 402 i inne 4xx; I 760; J 765; K 755; L 759; N 870; 770 netto do I/J.
**Zamknięcie roku:** jedno PK z 31.12, salda 4xx, 7xx i 870 na 860.
**Terminy automatyczne:** PIT-4R i PIT-11 do 31.01 (gdy były rachunki), PIT-11 osobom do końca lutego; sporządzenie sprawozdania i CIT-8 do 31.03; zatwierdzenie do 30.06; wysyłka do Szefa KAS do 10.07; ZUS do 15. i zaliczka PIT do 20. następnego miesiąca; sprawozdania projektu (domyślnie koniec + 30 dni); zwrot dotacji (koniec + 15 dni); koniec realizacji i umów; legitymacja studencka; 26. i 18. urodziny; odpowiedź na pismo; termin i wynik wniosku. (Daty ustawowe do potwierdzenia przez Księgową NGO.)
**„Do sprawdzenia” (13):** pusty plan kont; brak BO; miesiące bez dokumentów; dokumenty po terminie; dokumenty projektu bez pozycji; pozycje ponad zakres lub plan; błędy przesunięć; suma pozycji ≠ dotacja; projekty niezweryfikowane (odpada z AI); wskaźniki zagrożone; numeracja umów i rachunków; luki i duplikaty numerów dowodów; brak numeru 1.


## Dodatek C · Reguły kadr i administracji (kryteria akceptacji)
**Rachunek:** wolontariat: netto = brutto. Zlecenie bez ZUS (student): bez składek. Zlecenie z ZUS: student < 26 lat zwolniony; inny etat lub zlecenie ≥ minimalnej: tylko zdrowotna; inaczej społeczne + zdrowotna. Dzieło: bez składek (przypomnienie o RUD). Składki pracownika: emerytalna 9,76%, rentowa 1,5%, chorobowa 2,45% (dobrowolna). Płatnik: 9,76%, 6,5%, wypadkowa z ustawień, FP 2,45% (od progu minimalnej), FGŚP 0,1%. Zdrowotna 9% × (brutto − społeczne). PIT: ulga dla młodych → 0; brutto ≤ 200 zł → ryczałt 12%; inaczej koszty 20% (50% przy prawach autorskich), podstawa i podatek zaokrąglone do złotych, 12%. Netto = brutto − składki pracownika − PIT.
**Kontrole:** stawka godzinowa ≥ minimalna (blokada); PESEL: 11 cyfr, wagi 1,3,7,9,1,3,7,9,1,3, data urodzenia z PESEL; brak daty urodzenia nie może znaczyć „dorosły” (błąd szkicu: wiek 99) – wymagamy danych.
**Małoletni:** < 18 lat: dane opiekuna wymagane (w szkicu gwiazdka bez kontroli); < 13 lat: podpisuje opiekun; < 16 lat i umowa odpłatna: ostrzeżenie; klauzule i trzeci podpis w umowach.
**Wymagane dokumenty (10):** oświadczenie ZUS/PIT; RODO; zaświadczenie KRK; oświadczenie o krajach zamieszkania i niekaralności; standardy ochrony małoletnich; legitymacja; informacja o ryzyku/BHP; polisa NNW (porozumienie ≤ 30 dni); zgoda rodzica; RODO i wizerunek (rodzic).
**Numeracja:** umowy `UZ|UD|PW/RRRR/N`; rachunki `RRRR/MM/N`; delegacje `DL|KM/RRRR/N`; wyposażenie `W|ST|WNiP/RRRR/N`; pisma wychodzące `BS/RRRR/N`; przychodzące `WP/RRRR/N`; wkład rzeczowy `WR/RRRR/N`; potwierdzenie darowizny `RRRR/NNN`.
**Delegacja:** kilometrówka = km × stawka pojazdu; dieta: do 24 h: < 8 h 0, 8–12 h połowa, > 12 h cała; dłużej: cała za dobę, reszta ≤ 8 h połowa, > 8 h cała; posiłki pomniejszają o 25/50/25%; razem = km + diety + bilety + nocleg + inne. Księgowanie: PK Wn koszt / Ma 234.
**Dokumenty generowane:** 16 kadrowych (umowa zlecenia, o dzieło, porozumienie, rachunek, oświadczenia ZUS i o niekaralności, standardy, RODO, ryzyko, karta godzin, uchwały, zgoda rodzica, RODO rodzica) + delegacja, ewidencja przebiegu, wykaz i protokół wyposażenia, zestawienie ZUS, dane do PIT-11, potwierdzenie darowizny, rejestr korespondencji. Wzory edytora (7): pusty, pismo, oświadczenie, zaświadczenie, notatka, protokół, uchwała.
**Dane osobowe:** osoba (PESEL, adres, rachunek bankowy, urząd skarbowy, status, skany, w tym KRK), opiekun, uczestnicy projektu (małoletni), darczyńcy. W demie tylko dane przykładowe; w SaaS: minimalizacja, uprawnienia, retencja (do ADR w M9.7).

