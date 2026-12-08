import { formatMoney } from "@atria/domain";

export const pl = {
  app: { name: "Atria", skip: "Przejdź do treści", demo: "Wersja demo. Nie wpisuj prawdziwych danych osobowych.", example: "Przykład" },
  nav: {
    groups: { start: "Start", books: "Księgowość", org: "Organizacja", grants: "Dotacje", people: "Ludzie" },
    dashboard: "Pulpit", documents: "Dokumenty księgowe", trial: "Obroty i salda (ZOiS)", journal: "Dziennik", statement: "Wyciąg bankowy", projects: "Projekty", deadlines: "Terminy", settlements: "Rozrachunki", chart: "Plan kont", donations: "Darowizny", applications: "Wnioski grantowe", people: "Kadry i umowy", delegations: "Delegacje i kilometrówka", uepikEntries: "Przychody i koszty", uepikStatement: "Zestawienie przychodów i kosztów", result: "Wynik i zamknięcie roku", annual: "Sprawozdanie roczne", letters: "Pisma", templates: "Wzory dokumentów", equipment: "Wyposażenie",
    menu: "Menu", settings: "Ustawienia", close: "Zamknij menu", theme: "Zmień motyw",
  },
  documents: {
    title: "Dokumenty księgowe", lead: "Faktury, wyciągi i zapisy ręczne tej organizacji.", add: "Dodaj dokument",
    emptyTitle: "Nie ma jeszcze dokumentów", emptyText: "Dodaj pierwszy dokument, a zaksięgujemy go za ciebie.",
    cols: { number: "Numer", date: "Data", counterparty: "Kontrahent", amount: "Kwota", status: "Stan" },
    paid: "Zapłacona", unpaid: "Do zapłaty", pay: "Zapłać", received: "Wpłynęła", toReceive: "Do otrzymania", receive: "Zaksięguj wpływ", manual: "Zapis ręczny",
  },
  form: {
    kind: "Rodzaj dokumentu", kinds: { FZ: "Faktura kosztowa", FS: "Faktura sprzedaży", PK: "Zapis ręczny (polecenie księgowania)" },
    titleFs: "Nowa faktura sprzedaży", saveFs: "Zaksięguj fakturę sprzedaży", titlePk: "Nowy zapis ręczny", savePk: "Zaksięguj zapis",
    numberPk: "Numer zapisu", descriptionPk: "Opis zapisu", entryN: (n: number) => `Księgowanie ${n}`, debitAccount: "Konto Wn (obciążane)", creditAccount: "Konto Ma (uznawane)",
    chooseAccount: "Wybierz konto", addEntry: "Dodaj kolejne księgowanie", removeEntry: "Usuń to księgowanie",
    errEntry: "Wybierz dwa różne konta i wpisz kwotę większą od zera.",
    more: "Więcej szczegółów", project: "Projekt", line: "Pozycja budżetu", none: "Bez projektu",
    title: "Nowa faktura kosztowa", counterparty: "Kontrahent", number: "Numer faktury", date: "Data", amount: "Kwota brutto",
    amountHint: "Wpisz kwotę z przecinkiem, np. 1 230,00", save: "Zaksięguj fakturę", cancel: "Anuluj",
    errRequired: "Uzupełnij to pole.", errAmount: "Wpisz kwotę większą od zera, np. 1 230,00.",
  },
  trial: {
    title: "Obroty i salda (ZOiS)", lead: "Stany kont wynikające z zaksięgowanych dokumentów.",
    cols: { account: "Konto", name: "Nazwa", debit: "Obroty Wn", credit: "Obroty Ma", balance: "Saldo" },
    emptyTitle: "Brak zapisów", emptyText: "Konta pojawią się, gdy zaksięgujesz pierwszy dokument.",
  },
  onboarding: {
    title: "Zacznijmy od twojej organizacji", lead: "To zajmie dwie minuty. Wszystko możesz zmienić później w ustawieniach.",
    progress: "Postęp konfiguracji", steps: { org: "Organizacja", books: "Księgowość", start: "Start" },
    sampleTitle: "Chcesz tylko się rozejrzeć?", sampleText: "Wczytamy przykładową fundację z kilkoma dokumentami.", sampleCta: "Otwórz przykład: pełna księgowość", sampleUepikCta: "Otwórz przykład: uproszczona ewidencja",
    name: "Nazwa organizacji", nip: "NIP", nipHint: "10 cyfr, z myślnikami lub bez. Możesz uzupełnić później.", krs: "KRS", optional: "Opcjonalnie.",
    errNip: "Ten NIP nie wygląda poprawnie. Sprawdź cyfry.", regime: "Jak prowadzisz księgi?", full: "Pełna księgowość",
    fullHint: "Dekrety i konta (Wn/Ma), Obroty i salda, bilans. Wybierz, jeśli masz księgową.",
    uepik: "Uproszczona ewidencja przychodów i kosztów", uepikHint: "Bez podwójnego zapisu. Wybierz, jeśli tak zdecydował zarząd.", year: "Rok obrotowy",
    startWith: "Od czego zaczynasz?", empty: "Od zera", emptyHint: "Pusta organizacja.", withSample: "Z przykładowymi dokumentami", withSampleHint: "Dwie faktury, żeby zobaczyć, jak to działa.",
    next: "Dalej", back: "Wstecz", finish: "Utwórz organizację",
  },
  settings: {
    title: "Ustawienia", lead: "Dane organizacji i zarządzanie nimi.", org: "Organizacja", orgs: "Twoje organizacje", current: "obecna", addOrg: "Dodaj organizację",
    danger: "Usuwanie", deleteText: "Usunięcie organizacji kasuje wszystkie jej dokumenty z tego urządzenia. Nie da się tego cofnąć.", delete: "Usuń organizację",
    deleteConfirm: (n: string) => `Usuń „${n}” na stałe`,
    backup: {
      title: "Kopia zapasowa", text: "Dane są tylko na tym urządzeniu. Pobierz plik z kopią i trzymaj go w bezpiecznym miejscu. Plik zawiera dane osobowe, więc nie wysyłaj go przez zwykły e-mail.",
      download: "Pobierz kopię organizacji", restore: "Wczytaj kopię z pliku", chosen: "Wybrany plik", confirm: "Wczytaj jako nową organizację", cancel: "Nie wczytuj",
      summary: (p: { name: string; documents: number; projects: number; applications: number; people: number; exportedAt: string }) => `${p.name}: ${p.documents} dokumentów, ${p.projects} projektów, ${p.applications} wniosków, ${p.people} osób. Kopia z ${p.exportedAt.slice(0, 10)}.`,
      existsNote: "Taka organizacja jest już na tym urządzeniu. Kopia zostanie dodana jako osobna organizacja z dopiskiem „(kopia)”. Nic nie zostanie nadpisane.",
      newNote: "Kopia zostanie dodana jako nowa organizacja. Nic nie zostanie nadpisane.",
      done: "Kopia wczytana.",
      errors: { json: "Ten plik nie jest poprawnym plikiem kopii (nie da się go odczytać).", format: "To nie jest plik kopii z Atrii.", version: "Ta kopia pochodzi z nowszej wersji aplikacji i nie da się jej wczytać.", content: "W pliku brakuje danych albo są niespójne." },
    },
  },
  equipment: {
    title: "Wyposażenie", lead: "Ewidencja sprzętu i środków trwałych organizacji.", add: "Dodaj pozycję",
    kind: "Rodzaj", kinds: { W: "Wyposażenie", ST: "Środek trwały", WNiP: "Wartość niematerialna i prawna" } as Record<string, string>,
    suggest: (k: string) => `Podpowiedź na podstawie wartości: ${k}. Progi do potwierdzenia przez księgową.`,
    number: "Numer", name: "Nazwa", date: "Data nabycia", value: "Wartość", location: "Miejsce", holder: "Osoba odpowiedzialna", project: "Projekt", docNumber: "Numer faktury lub dokumentu", none: "Bez projektu",
    status: "Stan", inUse: "W użyciu", writtenOff: (d: string) => `Wycofane ${d}`, writeOff: "Wycofaj z użycia", restore: "Przywróć", remove: "Usuń", save: "Zapisz pozycję",
    emptyTitle: "Brak pozycji", emptyText: "Dodaj pierwszy sprzęt, a nadamy mu numer.", totals: "Razem w użyciu", more: "Więcej szczegółów",
    print: "Drukuj wykaz", errName: "Podaj nazwę.", errValue: "Podaj wartość większą od zera.",
  },
  templates: {
    title: "Wzory dokumentów", lead: "Wybierz wzór, uzupełnij i wydrukuj albo pobierz. Znaczniki w nawiasach {{ }} uzupełniamy za ciebie.",
    pick: "Wzór", names: { blank: "Pusty dokument", letter: "Pismo", statement: "Oświadczenie", certificate: "Zaświadczenie", note: "Notatka służbowa", protocol: "Protokół", resolution: "Uchwała" },
    bodies: {
      blank: "{{tresc}}",
      letter: "{{organizacja}}\nNIP {{nip}}, KRS {{krs}}\n\n{{miejscowosc}}, {{data}}\n\n{{adresat}}\n\nDotyczy: {{temat}}\n\nSzanowni Państwo,\n\n{{tresc}}\n\nZ poważaniem\n{{podpis}}",
      statement: "OŚWIADCZENIE\n\n{{miejscowosc}}, {{data}}\n\nJa, {{osoba}}, oświadczam, że {{tresc}}\n\n{{podpis}}",
      certificate: "ZAŚWIADCZENIE\n\n{{organizacja}} (NIP {{nip}}, KRS {{krs}}) zaświadcza, że {{osoba}} {{tresc}}\n\n{{miejscowosc}}, {{data}}\n\n{{podpis}}",
      note: "NOTATKA SŁUŻBOWA\n\nData: {{data}}\nTemat: {{temat}}\nSporządził(a): {{podpis}}\n\n{{tresc}}",
      protocol: "PROTOKÓŁ\n\n{{organizacja}}\n{{miejscowosc}}, {{data}}\n\nTemat: {{temat}}\n\nUczestnicy: {{osoba}}\n\nUstalenia:\n{{tresc}}\n\n{{podpis}}",
      resolution: "UCHWAŁA nr {{numer}}\n{{organizacja}}\nz dnia {{data}}\n\nw sprawie: {{temat}}\n\n§ 1. {{tresc}}\n\n§ 2. Uchwała wchodzi w życie z dniem podjęcia.\n\n{{podpis}}",
    } as Record<string, string>,
    vars: { miejscowosc: "Miejscowość", data: "Data", adresat: "Adresat", temat: "Temat", osoba: "Osoba", numer: "Numer", podpis: "Podpis" },
    text: "Treść dokumentu", textHint: "Możesz poprawić każde słowo. Zmiany w tej treści nie zmieniają samego wzoru.", fill: "Uzupełnij dane", reset: "Wróć do wzoru",
    print: "Drukuj lub zapisz jako PDF", word: "Pobierz dla Worda", register: "Dodaj do rejestru pism",
    unfilled: (list: string) => `Do uzupełnienia: ${list}`, allFilled: "Wszystkie znaczniki uzupełnione.", registered: "Dodano do rejestru pism.",
  },
  letters: {
    title: "Pisma", lead: "Rejestr korespondencji wychodzącej i przychodzącej.", add: "Dodaj pismo",
    out: "Wychodzące", in: "Przychodzące", direction: "Rodzaj pisma", number: "Numer", date: "Data", party: "Adresat lub nadawca", partyOut: "Adresat", partyIn: "Nadawca",
    subject: "Czego dotyczy", replyDue: "Termin odpowiedzi", replyDueHint: "Zostaw puste, jeśli odpowiedź nie jest potrzebna.", note: "Notatka", status: "Stan",
    replied: "Odpowiedziano", awaiting: "Czeka na odpowiedź", overdue: "Po terminie", markReplied: "Oznacz jako odpowiedziane", markOpen: "Cofnij odpowiedź", remove: "Usuń",
    save: "Zapisz pismo", emptyTitle: "Rejestr jest pusty", emptyText: "Dodaj pierwsze pismo, a nadamy mu numer.", numberHint: "Numer nadajemy automatycznie. Możesz go zmienić.",
    errNumberUsed: "Ten numer jest już w rejestrze.", filterAll: "Wszystkie",
  },
  dashboard: {
    lead: "Co jest do zrobienia teraz.", thisYear: "Dokumenty w tym roku",
    todoTitle: "Do zrobienia teraz", todoEmpty: "Nic nie wymaga uwagi. Możesz spokojnie pracować dalej.", open: "Otwórz",
    attention: {
      overdueDeadline: (p: Record<string, string | number>) => `Termin minął (${p.date}): ${p.label}`,
      soonDeadline: (p: Record<string, string | number>) => `Termin zbliża się (${p.date}): ${p.label}`,
      letterOverdue: (p: Record<string, string | number>) => `Odpowiedź na pismo po terminie (${p.date}): ${p.label}`,
      letterSoon: (p: Record<string, string | number>) => `Zbliża się termin odpowiedzi na pismo (${p.date}): ${p.label}`,
      unpaid: (p: Record<string, string | number>) => `Faktury do zapłaty: ${p.count}, razem ${formatMoney(Number(p.sum))}`,
      numberGaps: (p: Record<string, string | number>) => `Luki w numeracji dokumentów: ${p.list}`,
      numberDuplicates: (p: Record<string, string | number>) => `Powtórzone numery dokumentów: ${p.list}`,
      dateOutsideYear: (p: Record<string, string | number>) => `Dokumenty z datą spoza roku obrotowego: ${p.count}`,
      projectNoLines: (p: Record<string, string | number>) => `Projekt „${p.name}” nie ma pozycji budżetu`,
      projectGrantMismatch: (p: Record<string, string | number>) => `Projekt „${p.name}”: suma pozycji różni się od dotacji o ${formatMoney(Math.abs(Number(p.diff)))}`,
      projectDocNoLine: (p: Record<string, string | number>) => `Projekt „${p.name}”: dokumenty bez pozycji budżetu (${p.count})`,
      projectOverLimit: (p: Record<string, string | number>) => `Projekt „${p.name}”: pozycje ponad limit (${p.lines}). Potrzebny aneks`,
    },
    waiting: (n: number) => (n === 1 ? "1 faktura czeka na zapłatę" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? `${n} faktury czekają na zapłatę` : `${n} faktur czeka na zapłatę`),
  },
  journal: { title: "Dziennik", lead: "Wszystkie zapisy w kolejności dat.", debit: "Wn", credit: "Ma" },
  statement: {
    title: "Wyciąg bankowy", lead: "Dodaj operacje z wyciągu. Dla każdej od razu widzisz, jak zostanie zaksięgowana.", operation: "Operacja", noEntry: "Wpisz kwotę, żeby zobaczyć księgowanie.",
    addRow: "Dodaj operację", remove: "Usuń operację", save: "Zaksięguj wyciąg",
    kinds: {
      zapFZ: "Zapłata faktury od dostawcy", wypUZ: "Wypłata z umowy", wplFS: "Wpływ za fakturę", dotacja: "Dotacja", darowizna: "Darowizna", zus: "Składki ZUS", pit: "Zaliczka na PIT",
      oplata: "Opłata bankowa", odsetki: "Odsetki bankowe", wydatek: "Wydatek bez faktury", zwrot: "Zwrot dotacji", doKasy: "Wypłata do kasy", doBanku: "Wpłata z kasy", inne: "Inna operacja",
    },
  },
  projects: {
    title: "Projekty", lead: "Dotacje, budżety i to, ile już wydano.", new: "Dodaj projekt", emptyTitle: "Nie masz jeszcze projektów", emptyText: "Dodaj projekt z umowy dotacyjnej, a będziesz widzieć stan każdej pozycji budżetu.",
    name: "Nazwa projektu", funder: "Grantodawca", grant: "Kwota dotacji", start: "Początek", end: "Koniec", shift: "Dozwolone przesunięcia (%)", shiftHint: "Zwykle 10. Znajdziesz to w umowie.",
    budget: "Budżet", lineName: "Pozycja", plan: "Plan", addLine: "Dodaj pozycję", save: "Zapisz projekt", remove: "Usuń projekt", noFunder: "Bez grantodawcy",
    errDates: "Koniec nie może być przed początkiem.", errLines: "Dodaj co najmniej jedną pozycję z kwotą.", sumWarn: (a: string, b: string) => `Suma pozycji (${a}) różni się od dotacji (${b}).`,
    spent: "Wydano z dotacji", spentCol: "Wydano", left: "Zostało",
    states: { ok: "W planie", afterShift: "Po przesunięciu", withinShift: "W ramach przesunięcia", overLimit: "Ponad limit, potrzebny aneks" },
  },
  applications: {
    title: "Wnioski grantowe", lead: "Wnioski w przygotowaniu, złożone i rozstrzygnięte.", new: "Dodaj wniosek",
    emptyTitle: "Nie ma jeszcze wniosków", emptyText: "Dodaj wniosek, a po przyznaniu dotacji utworzysz z niego projekt jednym kliknięciem.",
    name: "Nazwa wniosku", funder: "Grantodawca", amount: "Wnioskowana kwota", status: "Stan", resultDate: "Termin rozstrzygnięcia", save: "Zapisz wniosek",
    statuses: { draft: "W przygotowaniu", submitted: "Złożony", awarded: "Przyznany", rejected: "Odrzucony" },
    createProject: "Utwórz projekt", openProject: "Otwórz projekty", remove: "Usuń", summary: (n: number) => `Wniosków: ${n}`,
    hasProject: "Projekt utworzony", changeStatus: "Zmień stan wniosku",
  },
  annual: {
    title: "Sprawozdanie roczne", lead: "Bilans, wynik finansowy, informacja dodatkowa i projekt uchwały. Sprawdź kompletność przed zatwierdzeniem.",
    checks: "Czy sprawozdanie jest gotowe?", ready: "Nie widzimy braków. Pokaż sprawozdanie księgowej do ostatecznego sprawdzenia.",
    issues: {
      empty: "Brak zapisów w księgach.", notBalanced: "Bilans się nie zgadza. Sprawdź zapisy ręczne i bilans otwarcia.",
      yearOpen: "Rok nie jest zamknięty. Wynik jest pokazany jako bieżący, bez przeniesienia na konto 860.", technicalAccount: "Konto techniczne bilansu otwarcia ma saldo. Dokończ bilans otwarcia.",
      noKrs: "Brakuje numeru KRS w ustawieniach organizacji.", noNotes: "Informacja dodatkowa jest pusta.",
    },
    balance: "Bilans", assets: "Aktywa", passives: "Pasywa", total: "Razem", item: "Pozycja", amount: "Kwota", resultTitle: "Rachunek zysków i strat",
    notes: "Informacja dodatkowa", notesHint: "Opisz działalność w roku, zasady rachunkowości i ważne zdarzenia. Zapisujemy to automatycznie.",
    resolution: "Projekt uchwały o zatwierdzeniu", print: "Drukuj lub zapisz jako PDF", deadlineNote: "Terminy: sporządzenie do 31 marca, zatwierdzenie do 30 czerwca, złożenie do 10 lipca. Daty potwierdź z księgową.",
    resolutionText: (name: string, year: number, assets: string, result: string, surplus: boolean) =>
      `UCHWAŁA nr ___ z dnia ___
${name}
w sprawie zatwierdzenia sprawozdania finansowego za rok ${year}

§ 1. Zatwierdza się sprawozdanie finansowe za rok ${year}, w którym suma bilansowa wynosi ${assets}, a wynik finansowy to ${surplus ? "nadwyżka" : "niedobór"} w kwocie ${result}.
§ 2. ${surplus ? "Nadwyżkę przeznacza się na działalność statutową." : "Niedobór pokrywa się z funduszy własnych."}
§ 3. Uchwała wchodzi w życie z dniem podjęcia.`,
  },
  hr: {
    title: "Kadry i umowy", lead: "Osoby, rachunki do umów i zestawienie składek oraz podatku.", demoWarn: "To wersja demo. Wpisuj tylko przykładowe dane osobowe.",
    people: "Osoby", addPerson: "Dodaj osobę", emptyTitle: "Nie dodano jeszcze osób", emptyText: "Dodaj osobę, z którą zawierasz umowę, a policzymy rachunek.",
    firstName: "Imię", lastName: "Nazwisko", pesel: "PESEL", peselHint: "11 cyfr. Z numeru odczytamy datę urodzenia.", errPesel: "Nieprawidłowy PESEL. Sprawdź cyfry.",
    zus: "Składki ZUS", zusOptions: { full: "Pełne składki", healthOnly: "Tylko zdrowotna (osoba ma inną umowę lub etat)", exempt: "Bez składek (np. student do 26 lat)" },
    savePerson: "Zapisz osobę", remove: "Usuń", born: "Ur.", age: (n: number) => `${n} lat`,
    newBill: "Nowy rachunek", billTitle: "Nowy rachunek do umowy", person: "Osoba", type: "Rodzaj umowy", types: { zlecenie: "Umowa zlecenia", dzielo: "Umowa o dzieło", volunteer: "Porozumienie wolontariackie" },
    number: "Numer rachunku", date: "Data", gross: "Kwota brutto", hours: "Liczba godzin (opcjonalnie)", hoursHint: "Sprawdzimy, czy stawka godzinowa nie jest niższa od minimalnej.",
    copyright: "Prawa autorskie (koszty 50%)", sickness: "Dobrowolna składka chorobowa", errMin: "Stawka godzinowa jest niższa od minimalnej. Zwiększ kwotę lub zmniejsz liczbę godzin.", errNoPerson: "Najpierw dodaj osobę.",
    preview: "Wyliczenie", net: "Do wypłaty", social: "Składki społeczne pracownika", health: "Składka zdrowotna", pit: "Zaliczka PIT", employer: "Składki płatnika (koszt organizacji)", saveBill: "Zaksięguj rachunek",
    summary: "Zestawienie ZUS i PIT", summaryEmpty: "Rachunki pojawią się tutaj po zaksięgowaniu.", month: "Miesiąc", gross2: "Brutto", zusEmp: "ZUS pracownika", zusPayer: "ZUS płatnika", pitCol: "PIT",
    ratesNote: "Stawki (2026) pochodzą ze szkicu i wymagają potwierdzenia przez księgową.",
  },
  delegations: {
    title: "Delegacje i kilometrówka", lead: "Rozlicz podróż służbową: diety, przejazdy, noclegi i kilometry własnym pojazdem.", add: "Rozlicz delegację",
    emptyTitle: "Nie ma jeszcze delegacji", emptyText: "Dodaj osobę w Kadrach, a potem rozlicz jej pierwszą podróż.", needPerson: "Najpierw dodaj osobę w Kadrach.",
    person: "Osoba", purpose: "Cel i trasa", start: "Wyjazd", end: "Powrót", vehicle: "Pojazd własny", noVehicle: "Bez pojazdu własnego", km: "Liczba kilometrów",
    vehicles: { car: "Samochód powyżej 900 cm³", carSmall: "Samochód do 900 cm³", motorcycle: "Motocykl", moped: "Motorower" },
    more: "Posiłki i koszty dodatkowe", breakfast: "Śniadania zapewnione", lunch: "Obiady zapewnione", dinner: "Kolacje zapewnione", tickets: "Bilety", lodging: "Noclegi", other: "Inne koszty",
    preview: "Rozliczenie", hours: "Czas podróży", allowance: "Dieta po potrąceniu posiłków", mileage: "Kilometrówka", total: "Do wypłaty", save: "Zaksięguj rozliczenie", number: "Numer",
    errPurpose: "Napisz, dokąd i po co jedzie osoba.", errTime: "Powrót musi być po wyjeździe.", errKm: "Wpisz liczbę kilometrów albo wybierz „Bez pojazdu własnego”.",
    ratesNote: "Stawki (2026) pochodzą ze szkicu i wymagają potwierdzenia przez księgową.", cols: { number: "Numer", date: "Data", person: "Osoba", purpose: "Cel", total: "Kwota" },
  },
  uepik: {
    title: "Przychody i koszty", lead: "Każdy wpis trafia do zestawienia przychodów i kosztów. Nie trzeba znać kont ani dekretów.", add: "Dodaj wpis",
    emptyTitle: "Nie ma jeszcze wpisów", emptyText: "Dodaj pierwszy przychód lub koszt, a zestawienie zbuduje się samo.",
    newTitle: "Nowy wpis", direction: "Co to jest?", revenue: "Przychód", cost: "Koszt", number: "Numer dowodu", date: "Data zdarzenia", counterparty: "Kontrahent", address: "Adres kontrahenta",
    description: "Opis zdarzenia", amount: "Kwota", revenueKind: "Rodzaj przychodu", costKind: "Rodzaj kosztu", save: "Zapisz wpis",
    revenues: { nonpaid: "Działalność nieodpłatna pożytku publicznego (składki, darowizny, dotacje)", paid: "Działalność odpłatna pożytku publicznego (sprzedaż)", other: "Pozostałe przychody" },
    costs: { deductible: "Koszt uzyskania przychodu", nondeductible: "Koszt niebędący kosztem uzyskania przychodu" },
    errDate: "Data musi być w roku obrotowym.", errCategory: "Wybierz, czy to przychód, czy koszt.",
    statementTitle: "Zestawienie przychodów i kosztów", statementLead: "Układ zgodny z załącznikiem nr 1 do rozporządzenia o uproszczonej ewidencji.",
    month: "Miesiąc", lp: "Lp.", dateCol: "Data", doc: "Nr dowodu", who: "Kontrahent", what: "Opis",
    c7: "Przychody z działalności nieodpłatnej", c8: "Przychody z działalności odpłatnej", c9: "Pozostałe przychody", c10: "Razem przychody", c11: "Koszty uzyskania przychodów", c12: "Koszty niestanowiące kosztów uzyskania",
    period: "Razem w okresie", ytd: "Razem od początku roku", income: "Dochód orientacyjny (przychody minus koszty uzyskania)",
    incomeNote: "Orientacyjnie. Wiążące rozliczenie podatkowe potwierdź z księgową.", emptyMonth: "W tym miesiącu nie ma wpisów.", export: "Pobierz CSV",
  },
  extras: {
    indicators: "Wskaźniki", indicatorsEmpty: "Nie dodano wskaźników. Dodaj te z umowy, np. liczba uczestników.", addIndicator: "Dodaj wskaźnik",
    indName: "Nazwa wskaźnika", target: "Cel", achieved: "Osiągnięto", threshold: "Minimalny próg (%)", thresholdHint: "Zwykle 80. Sprawdź w umowie.", saveIndicator: "Zapisz wskaźnik",
    updateValue: "Zmień osiągniętą wartość", errTarget: "Wpisz cel większy od zera.",
    states: { noValue: "Brak celu", done: "Zrealizowany", aboveMin: "Powyżej minimum", belowAfterEnd: "Poniżej minimum po zakończeniu, ryzyko zwrotu", atRisk: "Zagrożony", inProgress: "W trakcie" },
    contributions: "Wkład własny", contributionsEmpty: "Nie dodano wkładu własnego.", addContribution: "Dodaj wkład", cDesc: "Opis", cAmount: "Wartość", cDate: "Data", cKind: "Rodzaj", saveContribution: "Zapisz wkład",
    kinds: { financial: "Finansowy", personal: "Osobowy (praca)", inkind: "Rzeczowy" }, total: "Razem wkład własny", remove: "Usuń",
  },
  deadlines: {
    title: "Terminy", lead: "Co i kiedy trzeba złożyć.", what: "Co", note: "Daty ustawowe są orientacyjne. Potwierdź je z księgową.",
    status: { overdue: "Po terminie", soon: "Wkrótce", later: "Później" },
  },
  settlements: { title: "Rozrachunki", lead: "Kto jest ci winien i komu jesteś winien.", payable: "Do zapłaty", receivable: "Do otrzymania", emptyTitle: "Wszystko rozliczone", emptyText: "Nie ma nieopłaconych faktur." },
  chart: { title: "Plan kont", lead: "Konta, na które księgujemy dokumenty." },
  donations: { title: "Darowizny", lead: "Wpływy na konto darowizn.", total: "Razem", emptyTitle: "Brak darowizn", emptyText: "Dodaj operację „Darowizna” na wyciągu bankowym." },
  result: {
    title: "Wynik i zamknięcie roku", lead: "Ile organizacja zyskała lub straciła w roku obrotowym i co się stanie po zamknięciu.",
    resultLabel: "Wynik finansowy", surplus: "Nadwyżka", deficit: "Niedobór", cols: { item: "Pozycja", amount: "Kwota" },
    previewTitle: "Co zrobi zamknięcie roku", previewText: "Przeniesiemy salda kont kosztów i przychodów na konto 860 jednym dokumentem z 31 grudnia.",
    previewEmpty: "Nie ma jeszcze sald do przeniesienia.", close: "Zamknij rok", reopen: "Otwórz rok ponownie",
    closedTitle: "Rok jest zamknięty", closedText: "Dokument zamknięcia został zaksięgowany. Możesz go cofnąć, jeśli trzeba coś poprawić.",
    confirm: "Zamknięcie jest zapisane w księgach. Podgląd poniżej pokazuje dokładnie, co zostanie zaksięgowane.",
    emptyTitle: "Brak wyniku do pokazania", emptyText: "Wynik pojawi się, gdy zaksięgujesz koszty lub przychody.",
    debit: "Wn", credit: "Ma",
  },
  toast: { added: "Dokument zaksięgowany.", addedPk: "Zapis zaksięgowany.", received: "Wpływ zaksięgowany.", paid: "Faktura oznaczona jako zapłacona." },
} as const;

export type Messages = typeof pl;
export const t = pl;
export { formatMoney };

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
