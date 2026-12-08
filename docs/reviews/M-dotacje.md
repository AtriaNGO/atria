# Przegląd modułu projektów i budżetu (rozliczanie dotacji) – 2026-12-08

Zakres: packages/domain/src (budget, indicators, checks, deadlines, applications, types), apps/web: Projects.tsx, ProjectExtras.tsx, Applications.tsx, store.tsx. Tylko odczyt kodu, bez uruchamiania. Skala: BLOKUJE / WAŻNE / DROBNE. "Do potwierdzenia" = zależy od umowy lub przepisów i nie mam pewności.

## BLOKUJE (demo wprowadzi w błąd osobę rozliczającą dotację)

1. Brak kontroli sumy wydatków względem dotacji. checks.ts:61 i budget.ts:13 oceniają tylko pozycje osobno. Każda pozycja może przekroczyć plan o dozwolone % (stan "withinShift"), więc suma wydatków może przekroczyć dotację bez żadnego ostrzeżenia. Pasek w Projects.tsx:57 jest ucięty do 100%, co to ukrywa. Poprawka: dodać kontrolę `sum(spent) > grant` jako `projectOverGrant` (bad) i nie ucinać paska.
2. Przesunięcia nie istnieją jako funkcja. `validateShifts` (budget.ts:20) i parametr `shifted` w `lineState` (budget.ts:13, wywołanie budget.ts:34 zawsze `false`) nie mają użycia w UI ani w store. Stan "afterShift" jest nieosiągalny. Użytkownik nie może zapisać przesunięcia, jego daty, uzasadnienia ani akceptacji grantodawcy. Poprawka: encja `Shift` (projekt, data, pozycje przed/po, uzasadnienie, status zgłoszenia/akceptacji) i plan efektywny pozycji = plan + suma przesunięć.
3. Brak edycji projektu po utworzeniu. Projects.tsx nie ma formularza edycji (ProjectExtras zmienia tylko wskaźniki i wkład). Projekt z wniosku (store.tsx:175-176) powstaje z pustymi datami, `shiftPercent: 10`, `shiftMode: "change"` i jedną pozycją. Błędnego % lub trybu nie da się poprawić, a przy pustym `end` nie powstają terminy sprawozdania i zwrotu (deadlines.ts:22). Poprawka: edycja nagłówka projektu (daty, %, tryb, grant, numer umowy) i wymuszenie dat przed zapisem.
4. Brak kwalifikowalności w czasie. Wydatek liczy się do projektu wyłącznie po `projectId` (Projects.tsx:54, checks.ts:58), bez porównania daty z `start`/`end` projektu. Brak też pojęcia daty zapłaty (koszt poniesiony = zapłacony w okresie) i flagi "niekwalifikowany". Niekwalifikowane lub spoza okresu koszty zaniżają "Pozostało" i ukrywają przekroczenie. Poprawka: kontrola `date`/`paidDate` w [start,end] (ostrzeżenie `projectDocOutsidePeriod`) oraz pole `eligible` na dokumencie z wyłączeniem z `budgetReport`.
5. `budgetReport` sumuje kwoty wszystkich dokumentów z `lineId` bez względu na rodzaj (budget.ts:32). Przychód (FS), PK, korekta lub RK przypisane do pozycji zwiększą "wydane". Do potwierdzenia: czy Documents pozwala przypisać projekt do FS (Documents.tsx:92 przekazuje `projectId` także dla `kind`). Poprawka: filtrować po rodzajach kosztowych, kwoty korekt ze znakiem.

## WAŻNE

6. Tryb przesunięć niedostępny w UI. Projects.tsx:12 trzyma `mode`, ale nie ma pola wyboru (linie 23-28), a addProject zawsze dostaje "change". Tryb "increase" jest więc nieosiągalny dla nowego projektu. Poprawka: select trybu z opisem obu reguł.
7. Reguła zakresu (budget.ts:6-9) to uproszczenie. "Zmiana" = plan ± d, "zwiększenie" = 0..plan+d. Do potwierdzenia: w wielu umowach limit % dotyczy łącznej wartości przesunięć (np. do 10% całości dotacji) albo zwiększenia danej pozycji, a nie każdej pozycji z osobna od jej planu. Mała pozycja ma bardzo ciasny zakres, a duża zbyt luźny. Poprawka: tryb "limit sumy przesunięć % × dotacja" jako trzecia opcja i opis w UI, że to ustalenie z umowy.
8. Podpozycje poniżej minimum nie są sygnalizowane. `lineState` (budget.ts:13-16) nie sprawdza `spent < range.min`, a to ważne przy rozliczeniu, gdy pozycja jest niedowykonana (zakres min w trybie "change"). Do potwierdzenia: czy to ma być stan ostrzegawczy dopiero po końcu projektu. Poprawka: stan "underMin" po `end`.
9. Walidacja `shiftPercent`: `Number(v.pct) || 0` (Projects.tsx:22) przyjmuje wartości ujemne i >100. Ułamek (np. 7,5 zapisany z przecinkiem) daje NaN, czyli 0%, bez komunikatu. Poprawka: zakres 0-100, obsługa przecinka, błąd w formularzu.
10. Rozbieżność "budżet vs dotacja" (checks.ts:57, Projects.tsx:37) traktuje sumę pozycji jako równą dotacji. W typowej umowie budżet całkowity = dotacja + wkład własny, więc ostrzeżenie będzie fałszywe, a przy dopasowaniu do dotacji pozycje nie zawierają wkładu. Poprawka: oddzielić koszty ogółem od kosztów z dotacji (pole "z dotacji"/"z wkładu" na pozycji).
11. Wniosek -> projekt (store.tsx:175) bierze `grant: a.amount`, czyli kwotę wnioskowaną, nie przyznaną (może być niższa po negocjacji). Brak pól: numer i data umowy, kwota przyznana, transze. Poprawka: przy tworzeniu projektu zapytać o kwotę z umowy i daty.
12. Wkład własny (ProjectExtras.tsx:34-57, indicators.ts:23): tylko lista i suma. Brak wymaganego wkładu (kwota lub %) i porównania plan/wykonanie, brak wyceny wkładu osobowego (godziny x stawka, karta czasu, wolontariusz vs pracownik) i rzeczowego (źródło wyceny), brak powiązania wkładu finansowego z dokumentem kosztowym, brak kontroli daty w okresie projektu. Poprawka: pola `required` na projekcie, dla "personal" godziny i stawka, kontrola okresu.
13. Wskaźniki (indicators.ts:9-20): stan "aboveMin" (>= próg, < cel) po zakończeniu jest zielony. W wielu umowach niedowykonanie wskaźnika oznacza proporcjonalne pomniejszenie dotacji. Do potwierdzenia: w umowie. Brak jednostki, źródła weryfikacji i historii wartości (data, kto, dokument) – samo pole `achieved` zmieniane na blur bez śladu (ProjectExtras.tsx:81). Brak podziału na wskaźniki produktu i rezultatu. Poprawka: lista pomiarów z datą i źródłem, `achieved` = suma/ostatnia.
14. Terminy (deadlines.ts:23-24) sztywno: sprawozdanie +30 dni, zwrot +15 dni od `end`. Do potwierdzenia: terminy zależą od umowy i ustawy. Brak sprawozdań częściowych i okresowych, wniosków o płatność transz i rozliczenia zaliczek. Poprawka: terminy per projekt wpisywane z umowy (domyślnie z tych wartości, z oznaczeniem "do potwierdzenia").
15. Kontrola dat dla projektów wieloletnich: dokument spoza roku obrachunkowego to błąd (checks.ts:50-52, validate.ts:18). Do potwierdzenia: dla projektu trwającego dwa lata kosztów roku poprzedniego nie da się rozliczyć w nowym roku w tej samej księdze. Wskazówka dla użytkownika w UI.

## DROBNE

16. ProjectExtras.tsx:9, 36 i indicators.ts:6: `today` liczone z `toISOString()` (UTC) – około północy czas polski może dać datę o dzień wcześniejszą. Poprawka: data lokalna.
17. ProjectExtras.tsx:103: usunięcie wkładu bez potwierdzenia i bez cofnięcia. Poprawka: potwierdzenie lub komunikat z cofnięciem.
18. Applications.tsx:70-72: Usuń wniosek nie ostrzega, że istnieje powiązany projekt. Do potwierdzenia: zamierzone zachowanie.
19. ProjectExtras.tsx:66: `Number(value.replace(",", "."))` kasuje wartość z wpisanym tysiącem ("1 000" -> 0) i dopuszcza dowolnie dużą wartość. Poprawka: parsowanie z walidacją i komunikatem.
20. Projects.tsx:64: pasek i podsumowanie pokazują wydane/dotację bez wkładu własnego i bez transz otrzymanych. Poprawka: dodać kolumny "otrzymano", "wkład wymagany/wniesiony".

## Czego brakuje względem typowej umowy dotacyjnej

- Aneksy: wersjonowany budżet i harmonogram, data aneksu, zmiana kwoty/okresu/wskaźników. Dziś zmiana wymaga ręcznej edycji, której UI nie ma (pkt 3).
- Uczestnicy i lista obecności: rejestr uczestników (zgody RODO, kryteria), listy obecności na zajęciach, podpisy, godziny; wskaźniki liczone z nich, nie wpisywane ręcznie.
- Zestawienie dokumentów do sprawozdania: tabela wszystkich dokumentów projektu (nr, data wystawienia, data zapłaty, kontrahent, opis, kwota brutto, kwota z dotacji, kwota z wkładu, pozycja budżetu) z eksportem XLSX/PDF; sprawozdanie merytoryczne i finansowe.
- Rachunek bankowy projektu, odsetki bankowe od dotacji, wyciąg transz.
- Kwalifikowalność: VAT kwalifikowalny lub nie, koszty pośrednie/ryczałt, limity (np. koszty administracyjne), zasada konkurencyjności (validate.ts:38-39 ma progi 1500/3500 zł jako ostrzeżenia ogólne – do potwierdzenia, że odpowiadają wymaganiom grantodawcy), opis dokumentu zgodny z wymogiem (pieczęć "sfinansowano ze środków...").
- Kadra: karty czasu, zakres obowiązków, procent etatu, zgodność z budżetem; dokumentacja HR jest w hrdocs.ts, ale bez powiązania z pozycjami projektu.
- Rejestr zmian i ścieżka kontroli: kto i kiedy zmienił budżet, wskaźnik lub wkład (audit log dla projektu).
