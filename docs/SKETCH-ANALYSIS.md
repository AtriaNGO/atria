# Analiza szkicu „Księgi NGO – demo”

Źródło: `docs/sketch/ksiegi-ngo-demo.html` (kopia pliku od właściciela, ~3290 linii, jeden plik HTML/JS, dane w localStorage, bramka hasła w przeglądarce). Szkic służy jako wzór funkcji i języka domeny. Nie przenosimy jego kodu ani wyglądu (kolory, boczny pasek i Inter łamią zasady marki Atria).

## Silnik księgowy (rdzeń)
- **Plan kont** wg ustawy o rachunkowości dla NGO, zespoły 0–8 + konto techniczne; konta syntetyczne i analityczne (np. `402-02`), własne konta organizacji.
- **Typy dokumentów:** FZ faktura kosztowa, UZ rachunek do umowy zlecenia/o dzieło, FS faktura wystawiona, WB wyciąg bankowy, RK raport kasowy, PK polecenie księgowania, BO bilans otwarcia.
- **Operacje na wyciągu** (generują dekret): zapłata faktury, wypłata z umowy, wpływ za fakturę, dotacja, darowizna, ZUS, PIT, opłata bankowa, odsetki, wydatek bez faktury, zwrot dotacji, gotówka bank ↔ kasa, inna.
- **Numeracja** dokumentów (ciągła lub per typ), rok obrotowy, bilans otwarcia, zamknięcie roku.
- **Rozrachunki** (201/202): status „do zapłaty / zapłacone”, rozliczanie częściowe.
- **Raporty:** dziennik, obroty i salda (ZOiS), RZiS wg wariantu NGO, bilans, informacja dodatkowa, uchwała, CIT.
- **Dokument „opis”** do dowodu księgowego (merytoryczny, formalny, zatwierdzenie).

## Dotacje i projekty (to, co wyróżnia produkt)
- **Projekt:** umowa, okres, budżet w pozycjach, dozwolone przesunięcia (% i tryb), kontrola wykorzystania pozycji, podział faktury na pozycje budżetu (splits).
- **Wkład własny** finansowy i rzeczowy (wolontariat, rzeczowy), zestawienia i protokoły.
- **Rozliczenie:** zestawienie dokumentów, uczestnicy, listy obecności, wskaźniki (rezultaty/produkty) z progami, sprawozdania.
- **Wnioski grantowe:** statusy (planowany, w przygotowaniu, złożony, …).

## Moduły dodatkowe w szkicu
Terminy (ustawowe, projektowe, kadrowe), darowizny (potwierdzenia, lista darczyńców), kadry i umowy (osoby, umowy zlecenia/dzieło/wolontariat, rachunki, ZUS, PIT-11, kontrola PESEL i małoletnich), delegacje i kilometrówka, wyposażenie (rejestr, protokoły), pisma (korespondencja wychodząca/przychodząca), edytor dokumentów z szablonami, nagłówek pism, eksport PDF/DOCX, pulpit konfigurowalny (ukrywanie pozycji menu i kafli).

## Funkcje AI w szkicu (poza etapem 1)
Skan faktury do dokumentu (`runScan`), import wyciągu z PDF (`runWbi`), generowanie pism (`letRun`), wyciąganie wskaźników z dokumentów projektu (`indAiPrompt`). Etap 1 jest bez AI: zostawiamy tylko ręczne formularze i miejsca w kodzie pod późniejsze podłączenie.

## Do poprawy względem szkicu (UX i architektura)
- 19 pozycji menu w bocznym pasku → brandbook wymaga paska u góry i szuflady; trzeba pogrupować moduły (praca codzienna / dotacje / kadry i administracja / sprawozdawczość).
- Formularz dokumentu jest długi i wielosekcyjny → krótkie formularze, tryb „najpierw to, co niezbędne”.
- Jedna wielka sekcja JS z globalnym stanem → pakiety: `domain`, `data` (repozytoria), `ui`, aplikacja.
- Kwoty już w groszach (dobrze); zachować.
- Szkic jest tylko pełną księgowością z dekretami; tryb uproszczony (20% organizacji) trzeba dodać jako widok nad tym samym silnikiem.
- Dane w localStorage → repozytoria z `organization_id`.

## Otwarte pytanie
Zakres pierwszej wersji: szkic zawiera znacznie więcej niż rdzeń księgowy. Patrz decyzja w `DECISIONS.md`.
