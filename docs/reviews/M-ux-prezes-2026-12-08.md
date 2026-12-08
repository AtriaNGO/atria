# Przegląd UX z perspektywy prezesa: 2026-12-08

**Charakter oceny:** heurystyczne przejście kodu przez model (nie test z użytkownikiem, nie uruchomiono aplikacji). Stan repozytorium: commit `437b400`. Kryteria: `docs/ux/ZASADY.md` (5.1 do 5.6), `.claude/agents/recenzent-ux.md`, `.claude/agents/prezes-zarzadu.md` (w repozytorium nie ma pliku `prezes.md`; użyto `prezes-zarzadu.md`). Czytano: `apps/web/src/pages/{Onboarding,Documents,Projects,Dashboard,Settings}.tsx`, `ProjectExtras.tsx` (fragmenty), `packages/ui/src/index.tsx`, `packages/domain/src/checks.ts`, `apps/web/src/store.tsx`, `apps/web/src/App.tsx`, `packages/i18n/src/index.ts`.

## Czego nie dało się sprawdzić (bez zgadywania)
- Wygląd i zachowanie na 360 px, rozmiar celów dotyku, kontrast: nie uruchomiono aplikacji (tę część pokrywa osobny raport `automatyczny-przeglad-a11y-2026-12-08.md`).
- Czy `reloadDocs` ładuje dokumenty po ustawieniu `org`, czyli czy Pulpit na chwilę pokazuje "Nic nie wymaga uwagi" przed wczytaniem. Z kodu wynika tylko, że Pulpit nie sprawdza `loading`.
- Czy repozytorium danych (`r.*`) może rzucać błędy w praktyce (IndexedDB pełne, tryb prywatny). Kod nigdzie ich nie obsługuje.
- Strony nie czytane w tym przeglądzie: Terminy, Rozrachunki (cel linku "Otwórz" przy fakturach do zapłaty), Pisma. Scenariusz "co po terminie" poza zakresem.
- Zawartość "Dostosuj menu i pulpit" (5.6): nie ma jej w `Settings.tsx`.

## Scenariusze: liczba kroków i miejsca, w których prezes utknie
| Scenariusz | Kroki (kliknięcia i wpisy) | Gdzie utknie |
|---|---|---|
| Onboarding (własna organizacja) | 3 ekrany: nazwa (+NIP, KRS) → księgi + rok → start; ok. 6 do 8 akcji | Wybór "Pełna księgowość" czy "uproszczona ewidencja" bez wskazówki, co pasuje do niego (O-2) |
| Dodaj fakturę | Dokumenty → Dodaj dokument → 4 pola → Zaksięguj fakturę; ok. 7 akcji | Pomylona kwota nie do poprawienia (B-2); powiązanie z projektem schowane (W-6) |
| Zapłać | Wiersz → Zapłać; 1 klik | Nie wie, że to tylko oznaczenie, a nie przelew; nie cofnie (B-2, W-5) |
| Stan projektu | Projekty; 0 kliknięć, ale liczby bez opisu | Dwie liczby pod paskiem bez etykiet (W-7) |
| Co jest do zrobienia | Pulpit; 0 kliknięć | Brak głównego działania na ekranie; daty w formacie technicznym (D-3, D-4) |
| Kopia zapasowa | Ustawienia → Pobierz kopię; 2 kliknięcia | Brak potwierdzenia, że plik się zapisał; brak przypomnienia (W-9) |

Niezrozumiałe słowa na ścieżkach: "Wn/Ma" (hint pełnej księgowości, `packages/i18n/src/index.ts:41`), "dekrety", "Zaksięguj" (przycisk), "polecenie księgowania", "Konto Wn (obciążane)", "Dozwolone przesunięcia (%)", "Pozycja" (budżetu), "Kwota brutto". Słownika z dymkami (5.3) w kodzie nie ma: wyszukanie "słownik/dymek" nie zwróciło niczego.

---

## Uwagi

### Blokuje

**B-1. Usunięcie projektu jednym kliknięciem, bez potwierdzenia, bez cofnięcia, bez sprawdzenia powiązań**
- Miejsce: `apps/web/src/pages/Projects.tsx:196`, `apps/web/src/store.tsx:188-192`.
- Dowód: `onClick={() => removeProject(p.id)}` wywołuje od razu `r.projects.remove(id)`. Projekt niesie budżet, wskaźniki i wkład własny (`ProjectExtras`). Dokumenty z `projectId` nie są sprawdzane ani blokowane, a ich `projectId` zostaje osierocony. Przycisk "Usuń projekt" stoi obok przycisków dodawania wskaźników, w tym samym rzędzie wizualnym karty.
- Naruszona zasada: 5.4 (cofnij zamiast "Na pewno?", usunięcie powiązanych danych blokowane z wyjaśnieniem i linkiem).
- Poprawka: usuń przycisk z widoku głównego karty (menu "Więcej"). Jeśli są powiązane dokumenty, zablokuj z komunikatem "X dokumentów jest przypisanych do tego projektu" i linkiem. Jeśli nie ma, usuń z toastem "Cofnij" (8 s) albo miękkie usunięcie z możliwością przywrócenia.

**B-2. Dokumentu nie da się poprawić, usunąć ani cofnąć jego zapłaty**
- Miejsce: `apps/web/src/pages/Documents.tsx:139-155`, `apps/web/src/store.tsx:277-283` (`pay` wychodzi, gdy `d.paid`; w sklepie nie ma operacji edycji, usunięcia ani cofnięcia zapłaty; `grep` po `removeDocument|updateDocument|unpay` pusty).
- Dowód: wiersz dokumentu ma tylko przycisk "Zapłać". Toast po zapłacie (`Documents.tsx:150`, `index.ts:217`) nie ma akcji "Cofnij". Pomyłka w kwocie, numerze czy kontrahencie przy "Dodaj fakturę" jest nieodwracalna, a "Zapłać" księguje zapis płatności bez podglądu skutków.
- Naruszone zasady: 5.4 (cofnij; zasady "edytuj/usuń jednolite we wszystkich modułach"), 5.1 (lista → szczegół → edycja).
- Poprawka: (1) toast "Cofnij" po dodaniu i po zapłacie; (2) "Więcej" przy wierszu: Popraw, Usuń (z blokadą, gdy dokument zamknięty/rozliczony); (3) "Cofnij zapłatę" dla własnego błędu.

**B-3. Pole nazwy organizacji w Ustawieniach zachowuje starą nazwę po zmianie organizacji i przy blur nadpisze nazwę nowej**
- Miejsce: `apps/web/src/pages/Settings.tsx:216` (`useState(org?.name ?? "")`) i `:237` (`onBlur={() => name.trim() && updateOrg({ name: name.trim() })}`).
- Dowód: komponent nie jest remontowany przy zmianie organizacji (trasa `/ustawienia` bez `key`, `App.tsx:113`; przełącznik organizacji to `<select>` w nagłówku, `App.tsx:73`). Po "Wczytaj jako nową organizację" (`Settings.tsx:264`, `store.tsx:206-209` robi `switchOrg(created.id)`) albo po przełączeniu w nagłówku stan `name` pozostaje nazwą poprzedniej organizacji. Wejście i wyjście z pola nazwy zmienia nazwę nowej organizacji na starą. Efekt: ciche uszkodzenie danych. Rzadkość: wymaga zmiany organizacji na tej stronie, ale wczytanie kopii dzieje się właśnie tutaj.
- Poprawka: `key={org.id}` na treści strony albo synchronizacja `name` z `org.name` w efekcie. Dodatkowo zapis tylko po faktycznej zmianie wartości i komunikat "Zapisano".

### Ważne

**W-1. Zamknięcie arkusza (kliknięcie w tło, Escape) gubi wpisane dane bez ostrzeżenia**
- Miejsce: `packages/ui/src/index.tsx:84` (`<div className="scrim" onClick={onClose} />`), używane w `Documents.tsx:95`, `Projects.tsx:138`.
- Dowód: na telefonie przypadkowy dotyk poza arkuszem zamyka formularz projektu (15 i więcej wpisanych pól) bez śladu. Naruszona zasada 5.1: "niezapisany formularz zawsze zachowuje wersję roboczą".
- Poprawka: zachowaj wersję roboczą (stan w sklepie / `sessionStorage`) i pokaż ją przy ponownym otwarciu ("Wróć do rozpoczętego dokumentu"), albo tło nie zamyka niezapisanego formularza.

**W-2. Formularz nowego projektu przekracza budżet 7 pól**
- Miejsce: `apps/web/src/pages/Projects.tsx:140-153`.
- Dowód: sześć pól projektu (nazwa, grantodawca, kwota, początek, koniec, przesunięcia) plus każda pozycja budżetu dokłada dwa pola (nazwa, plan); już przy jednej pozycji jest 8 widocznych pól. Brak podziału na kroki (5.2, 5.7).
- Poprawka: krok 1 "Projekt" (nazwa, grantodawca, kwota, daty), krok 2 "Budżet" (pozycje), "Przesunięcia" pod "Więcej szczegółów" z domyślnym 10 widocznym jawnie.

**W-3. Błędy pól pojawiają się dopiero po próbie zapisu, nie przy opuszczeniu pola (Onboarding, Projekt)**
- Miejsce: `Onboarding.tsx:19,46-47` (`touched` ustawiane dopiero w "Dalej"), `Projects.tsx:140,142` (`touched` po submit).
- Dowód: brak `onBlur`. Dobry wzór jest w `Documents.tsx:85-87` (`bind` z `onBlur`); tam błędy są zgodne z 5.2, tu nie. Błąd daty końca w Projekcie (`Projects.tsx:144`) działa na żywo, więc zachowanie w jednym formularzu jest niespójne.
- Poprawka: wspólny wzorzec `bind` z `onBlur` dla wszystkich formularzy.

**W-4. Pole "Rok obrotowy" w onboardingu bez walidacji**
- Miejsce: `Onboarding.tsx:60`, `:13`.
- Dowód: `fiscalYear: Number(e.target.value)`. Wyczyszczone pole daje 0; `stepOk` sprawdza tylko krok 0, więc "Dalej" przechodzi, a organizacja powstaje z rokiem 0 (`finish`, linia 20). Domena potem liczy terminy z roku 0.
- Poprawka: walidacja zakresu (np. 2000 do 2100) z błędem pod polem; lepiej lista wyboru: rok bieżący, poprzedni.

**W-5. Przycisk "Zapłać" sugeruje wykonanie przelewu, a tylko oznacza fakturę**
- Miejsce: `Documents.tsx:150`, `index.ts:14` (`pay: "Zapłać"`), toast `index.ts:217` ("Faktura oznaczona jako zapłacona").
- Dowód: aplikacja nie robi przelewu; księguje płatność. Prezes może uznać, że faktura jest opłacona, choć nie wykonał przelewu. Przycisk mówi coś innego niż robi (5.3: przyciski mówią, co się stanie). Brak daty zapłaty (księguje bez pytania "kiedy?").
- Poprawka: "Oznacz jako zapłaconą" (dla FS: "Oznacz jako wpłynęła"), krótka podpowiedź "Przelew wykonaj w banku", pole daty zapłaty z domyślnym dzisiaj.

**W-6. Powiązanie faktury z projektem i pozycją budżetu schowane i nieuświadomione; projekt pokazuje zero**
- Miejsce: `Documents.tsx:102-114`, `Projects.tsx:170-172`, `checks.ts:55`.
- Dowód: wybór projektu jest pod przyciskiem "Więcej szczegółów" i tylko gdy projekty istnieją. Wydatki projektu liczone są wyłącznie z dokumentów z `projectId`. Faktura bez projektu jest po cichu pominięta w stanie projektu, a Pulpit ostrzega tylko o dokumentach z projektem, ale bez pozycji (`projectDocNoLine`). Prezes, który pominie "Więcej", zobaczy "Wydano 0 zł" i uzna, że projekt stoi dobrze.
- Poprawka: wybór projektu widoczny wprost, gdy istnieje choć jeden projekt, z jawną opcją "Bez projektu" jako wartością wybraną; w stanie projektu podpowiedź "Do projektu liczą się tylko faktury z wybranym projektem".

**W-7. Stan projektu: dwie liczby pod paskiem bez opisu; pasek ucina przekroczenie**
- Miejsce: `Projects.tsx:173,179-180`.
- Dowód: `<span>{formatMoney(spent)}</span><span>{formatMoney(p.grant)}</span>` bez widocznych etykiet ("Wydano", "Dotacja"). `aria-label` na pasku nie pomaga widzącemu. `Math.min(100, ...)` ukrywa wydatki ponad dotację. Brak zdania podsumowującego i brak sygnału "wszystko w porządku / jest problem" na poziomie projektu (stany tylko per pozycja w tabeli, 5 kolumn).
- Poprawka: zdanie nad paskiem: "Wydano 12 000,00 zł z 64 200,00 zł (19%). Zostało 52 200,00 zł." plus jedna plakietka stanu projektu (najgorszy stan pozycji, np. "Ponad limit, potrzebny aneks" z linkiem do pozycji). Przekroczenie pokazać kolorem i tekstem.

**W-8. Brak stanu błędu w całej aplikacji; Pulpit nie ma stanu ładowania; teksty stanów poza i18n**
- Miejsce: `store.tsx` (brak `catch`: wszystkie operacje `await r.*` bez obsługi), `Onboarding.tsx:20` (`finish` bez obsługi błędu i bez blokady ponownego kliknięcia), `Dashboard.tsx:100`, `Documents.tsx:133` i `App.tsx:92` (literał "Ładowanie…").
- Dowód: zasada 5.1 wymaga trzech stanów (ładowanie, pusty, błąd słowami z wyjściem). Błąd zapisu dziś zakończy się nieobsłużonym odrzuceniem obietnicy i brakiem reakcji. "Utwórz organizację" można kliknąć dwa razy i utworzyć dwie organizacje (nie sprawdzono w działaniu, wynika z braku blokady w kodzie).
- Poprawka: warstwa błędu w sklepie (np. `error` + toast/ramka "Nie udało się zapisać. Spróbuj ponownie."), blokada przycisków w trakcie zapisu, ładowanie na Pulpicie, teksty do `t.*`.

**W-9. Kopia zapasowa: brak potwierdzenia pobrania, przypomnienia i ostrzeżenia przed usunięciem organizacji**
- Miejsce: `Settings.tsx:218-224` (po `a.click()` brak komunikatu), `:271-280`.
- Dowód: pobranie nie ustawia `msg`, więc prezes nie wie, czy plik się zapisał ani gdzie. Dane są "tylko na tym urządzeniu" (`index.ts:48`), a nic nie przypomina o kopii, np. na Pulpicie ("Ostatnia kopia: nigdy"). Usunięcie organizacji (`:276`) ma przycisk z nazwą ("Usuń „X” na stałe", dobrze), ale bez podglądu skutków (ile dokumentów, projektów zniknie) i bez propozycji pobrania kopii przed usunięciem (5.4).
- Mocna strona: wczytanie kopii ma podgląd skutków i potwierdzenie słowem działania, nic nie nadpisuje (`Settings.tsx:259-267`, `index.ts:50-52`).
- Poprawka: komunikat "Kopia zapisana: nazwa_pliku" i zapamiętana data kopii; pozycja "Zrób kopię zapasową" na liście "Do zrobienia teraz", gdy minęło X dni; przy usuwaniu: "Zniknie: 14 dokumentów, 2 projekty. Najpierw pobierz kopię" z przyciskiem.

**W-10. Brak terminu płatności: Pulpit nie powie, co zapłacić do kiedy**
- Miejsce: `Documents.tsx:98-101` (formularz bez terminu płatności), `checks.ts:39` (`unpaid` ma tylko liczbę i sumę, ważność "info"), `Dashboard.tsx:104`.
- Dowód: główna potrzeba persony ("wiedzieć, co zapłacić i nie przegapić terminu") nie ma danych: faktura do zapłaty to zawsze "Info", nie "Pilne", nawet gdy termin minął. Nie sprawdzono, czy model domeny ma pole terminu (formularz go nie ma).
- Poprawka: opcjonalne pole "Termin płatności" (domyślnie data faktury plus 14 dni, wartość jawna), pozycja "Faktura X: zapłać do 20.12" w "Do zrobienia teraz", ważność wg terminu.

**W-11. Onboarding: wybór rodzaju ksiąg bez pomocy, domyślnie "Pełna księgowość"; żargon**
- Miejsce: `Onboarding.tsx:13,54-59`, `index.ts:41-42`.
- Dowód: opis pełnej księgowości używa "Dekrety i konta (Wn/Ma), Obroty i salda, bilans" bez wyjaśnienia, a jedyną wskazówką wyboru jest "jeśli masz księgową". Prezes bez księgowej nie wie, co wybrać; wartość domyślna jest jawna, ale nieuzasadniona (5.2) i zmienia cały zestaw menu (UEPiK, 5.6). Zasada 5.3 (zwykłe słowo przed terminem) naruszona: opis zaczyna się od terminów.
- Poprawka: pytanie wprost: "Kto prowadzi księgi?" z odpowiedziami zwykłym językiem ("Mamy księgową lub biuro rachunkowe: pełna księgowość", "Prowadzimy sami, mamy niewielkie przychody: uproszczona ewidencja", "Nie wiem: zapytaj księgową; możesz zmienić później") i krótkim wyjaśnieniem skutków. Czy zmiana jest możliwa później, trzeba potwierdzić w produkcie: lead obiecuje "wszystko możesz zmienić później" (`index.ts:33`), a `Settings.tsx:238` pokazuje rodzaj ksiąg tylko do odczytu. Obietnica prawdopodobnie nieprawdziwa dla rodzaju ksiąg i roku.

### Drobne

**D-1. Zmiana "Rodzaju dokumentu" na zapis ręczny podmienia formularz i gubi dane.** `Documents.tsx:160-161`: przejście FZ/FS zachowuje stan (ten sam komponent), ale PK montuje inny komponent. Dokładnie błąd opisany w 5.1 (otwarte okno zastępowane innym). Poprawka: jeden formularz z polami warunkowymi lub ostrzeżenie o utracie.

**D-2. Zapis ręczny: żargon i budżet pól.** `Documents.tsx:45-57`: "Konto Wn (obciążane)", lista kont `{numer} {nazwa}` (kod konta przed nazwą, wbrew 5.3 "kody jako uzupełnienie"), 3 pola stałe plus 3 na każde księgowanie, więc >7 już przy drugim księgowaniu. To działanie dla księgowej, ale dostępne z tej samej listy "Rodzaj dokumentu" co faktura prezesa. Poprawka: ukryć PK dla ról nie-księgowych albo oznaczyć jako "dla księgowej".

**D-3. Pulpit nie ma głównego działania.** `Dashboard.tsx:97-114`: brak przycisku akcentowego ("Dodaj dokument"), choć to najczęstsze zadanie. Spec 5.7: lista priorytetów plus 4 liczby; jest 2 liczby ("Do zapłaty", "Dokumenty w tym roku"), z czego druga ("Dokumenty w tym roku") nie wspiera żadnej decyzji prezesa. Poprawka: przycisk "Dodaj dokument" w `PageHead`; zamiast licznika dokumentów np. "Wydano z dotacji" lub "Saldo na koncie" (po ustaleniu, co jest obliczalne).

**D-4. Daty na Pulpicie w formacie technicznym; etykiety ważności zaszyte w kodzie.** `checks.ts:30-36` przekazuje `d.date` (ISO) do `index.ts:94-97`, bez `formatDate`; `Dashboard.tsx:104` ma literały "Pilne/Sprawdź/Info" poza i18n. Nie sprawdzono w działaniu, czy `date` jest ISO. Poprawka: `formatDate` w tekstach i słownik etykiet w i18n.

**D-5. Pulpit: dwa różne cele dla tej samej informacji o zaległych fakturach.** Pozycja listy kieruje do `/rozrachunki` (`checks.ts:39`), karta "Do zapłaty" do `/dokumenty` (`Dashboard.tsx:112`). Poprawka: jeden cel (lista faktur do zapłaty); lista bez limitu długości, dla czytelności pokazać 5 najpilniejszych i "Pokaż wszystkie".

**D-6. Onboarding: brak `<form>`, więc Enter nie przechodzi dalej; przycisk "Anuluj" prowadzi do pierwszej organizacji, nie do poprzedniego widoku.** `Onboarding.tsx:75-79`, `:78` (`switchOrg(orgs[0].id)`). Dwie przyciski o równej wadze w karcie przykładu (`:31`) konkurują z głównym "Dalej". Poprawka: `<form onSubmit>`; "Wróć do <aktualna organizacja>".

**D-7. Ustawienia: zapis nazwy bez potwierdzenia i bez komunikatu o pustej nazwie.** `Settings.tsx:237`: pusta nazwa jest po cichu odrzucana, brak "Zapisano". Poprawka: błąd pod polem i krótki komunikat po zapisie.

**D-8. Toast po akcji to `role="status"` na elemencie przełączanym atrybutem `hidden`.** `Documents.tsx:162`: odczyt przez czytnik ekranu może nie zadziałać, bo region live pojawia się razem z treścią. Weryfikacja: Audytor a11y.

---

## Mocne strony (żeby nie psuć)
- Formularz faktury: 4 pola widoczne plus warunkowe projekt/pozycja (≤7), walidacja przy `onBlur`, błędy słowami pod polem, podpowiedź formatu kwoty (`Documents.tsx:96-101`).
- Puste stany z jednym działaniem "co teraz" (dokumenty, projekty).
- Wczytanie kopii: podgląd skutków, nic nie jest nadpisywane, przycisk mówi, co zrobi (`Settings.tsx:259-267`).
- Usunięcie organizacji wymaga drugiego kliknięcia z nazwą organizacji w treści przycisku.
- Lista "Do zrobienia teraz" sortowana wg ważności, z linkiem do właściwego miejsca; język prostych zdań.
- Zaksięgowanie faktury ma toast potwierdzający efekt.

## Werdykt: NIE
Trzy uwagi "blokuje" (B-1, B-2, B-3). Po ich usunięciu, W-1, W-5, W-8 i W-10 jako minimum przed ponowną bramką Prezesa. Ocena heurystyczna modelu; wymaga potwierdzenia testem z prawdziwym użytkownikiem (zgodnie z `docs/PLAN.md`: przejście heurystyczne, nie test z użytkownikiem).
