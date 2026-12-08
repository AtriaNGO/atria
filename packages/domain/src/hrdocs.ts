import { fillTemplate, type TemplateVars } from "./templates";

/** Dokumenty kadrowe generowane z danych osoby i organizacji. Teksty to wzory robocze do weryfikacji przez księgową lub prawnika. */
export const HR_DOC_KINDS = [
  "zlecenie", "dzielo", "wolontariat", "oswZusPit", "rodo", "niekaralnosc", "standardy", "ryzyko", "kartaGodzin", "zgodaRodzica", "rodoRodzica", "rachunekWzor",
] as const;
export type HrDocKind = (typeof HR_DOC_KINDS)[number];

export interface HrContext {
  org: { name: string; nip?: string };
  person: { firstName: string; lastName: string; pesel: string; birthDate: string };
  date: string;
  /** Pola opcjonalne, brakujące zostają jako znaczniki {{...}} do uzupełnienia ręcznie. */
  number?: string; subject?: string; amount?: string; from?: string; to?: string; guardian?: string;
}

const HEAD = "{{miejscowosc}}, dnia {{data}}\n\n";
const BODY: Record<HrDocKind, { title: string; text: string }> = {
  zlecenie: { title: "Umowa zlecenia", text: "UMOWA ZLECENIA nr {{numer}}\n\nzawarta w dniu {{data}} pomiędzy {{organizacja}} (NIP {{nip}}), zwaną Zleceniodawcą, a {{osoba}} (PESEL {{pesel}}), zwanym(ą) Zleceniobiorcą.\n\n§ 1. Zleceniodawca zleca, a Zleceniobiorca zobowiązuje się wykonać: {{przedmiot}}.\n\n§ 2. Termin wykonania: od {{od}} do {{do}}.\n\n§ 3. Wynagrodzenie brutto: {{kwota}}. Płatne w terminie 14 dni od złożenia rachunku.\n\n§ 4. Zleceniobiorca zobowiązuje się do zachowania poufności danych, do których uzyska dostęp.\n\n§ 5. Zmiany umowy wymagają formy pisemnej.\n\nZleceniodawca ………………………        Zleceniobiorca ………………………" },
  dzielo: { title: "Umowa o dzieło", text: "UMOWA O DZIEŁO nr {{numer}}\n\nzawarta w dniu {{data}} pomiędzy {{organizacja}} (NIP {{nip}}), zwaną Zamawiającym, a {{osoba}} (PESEL {{pesel}}), zwanym(ą) Wykonawcą.\n\n§ 1. Wykonawca zobowiązuje się wykonać dzieło: {{przedmiot}}.\n\n§ 2. Termin oddania dzieła: {{do}}.\n\n§ 3. Wynagrodzenie brutto: {{kwota}}, płatne po odbiorze dzieła.\n\n§ 4. Prawa autorskie do dzieła (jeśli powstają): {{prawa}}.\n\nZamawiający ………………………        Wykonawca ………………………" },
  wolontariat: { title: "Porozumienie o wykonywaniu świadczeń wolontarystycznych", text: "POROZUMIENIE WOLONTARIACKIE nr {{numer}}\n\nzawarte w dniu {{data}} pomiędzy {{organizacja}}, zwaną Korzystającym, a {{osoba}} (PESEL {{pesel}}), zwanym(ą) Wolontariuszem.\n\n§ 1. Wolontariusz nieodpłatnie wykonuje: {{przedmiot}}.\n\n§ 2. Okres: od {{od}} do {{do}}.\n\n§ 3. Korzystający zapewnia ubezpieczenie od następstw nieszczęśliwych wypadków (przy porozumieniu dłuższym niż 30 dni) oraz informację o ryzyku związanym z wykonywaną pracą.\n\n§ 4. Wolontariuszowi nie przysługuje wynagrodzenie.\n\nKorzystający ………………………        Wolontariusz ………………………" },
  oswZusPit: { title: "Oświadczenie do celów ZUS i podatkowych", text: HEAD + "OŚWIADCZENIE\n\nJa, {{osoba}} (PESEL {{pesel}}), oświadczam w związku z umową z {{organizacja}}, że:\n\n☐ jestem uczniem lub studentem do ukończenia 26 lat,\n☐ jestem zatrudniony(a) na umowie o pracę z wynagrodzeniem co najmniej minimalnym i podlegam z tego tytułu ubezpieczeniom,\n☐ prowadzę działalność gospodarczą i opłacam składki,\n☐ jestem emerytem lub rencistą,\n☐ nie spełniam żadnego z powyższych warunków.\n\nZobowiązuję się niezwłocznie zawiadomić o zmianie powyższych danych.\n\n………………………\n(podpis)" },
  rodo: { title: "Klauzula informacyjna RODO", text: HEAD + "INFORMACJA O PRZETWARZANIU DANYCH OSOBOWYCH\n\nAdministratorem danych osobowych {{osoba}} jest {{organizacja}}. Dane przetwarzamy w celu zawarcia i wykonania umowy, rozliczeń podatkowych i ubezpieczeniowych oraz dochodzenia roszczeń (art. 6 ust. 1 lit. b, c, f RODO).\n\nDane przechowujemy przez okres wymagany przepisami. Przysługuje Pani/Panu prawo dostępu do danych, ich sprawdzenia, poprawiania, ograniczenia przetwarzania oraz skargi do Prezesa UODO.\n\nPotwierdzam zapoznanie się z informacją.\n\n………………………\n(podpis)" },
  niekaralnosc: { title: "Oświadczenie o niekaralności", text: HEAD + "OŚWIADCZENIE\n\nJa, {{osoba}} (PESEL {{pesel}}), oświadczam, że nie byłem(am) skazany(a) za przestępstwa przeciwko życiu i zdrowiu, wolności seksualnej i obyczajności, ani za inne przestępstwa na szkodę małoletnich, i nie toczy się przeciwko mnie takie postępowanie. W okresie ostatnich lat mieszkałem(am) w: {{kraje}}.\n\nŚwiadomy(a) odpowiedzialności za składanie fałszywych oświadczeń.\n\n………………………\n(podpis)" },
  standardy: { title: "Oświadczenie o zapoznaniu ze standardami ochrony małoletnich", text: HEAD + "OŚWIADCZENIE\n\nJa, {{osoba}}, oświadczam, że zapoznałem(am) się ze Standardami Ochrony Małoletnich obowiązującymi w {{organizacja}}, rozumiem je i będę ich przestrzegać, w tym zasad bezpiecznego kontaktu z dziećmi oraz obowiązku reagowania na sygnały krzywdzenia.\n\n………………………\n(podpis)" },
  ryzyko: { title: "Informacja o ryzyku zawodowym i BHP", text: HEAD + "INFORMACJA O RYZYKU\n\n{{organizacja}} informuje {{osoba}} o ryzyku związanym z wykonywaniem: {{przedmiot}}, oraz o zasadach bezpieczeństwa i higieny pracy obowiązujących na stanowisku: {{ryzyka}}.\n\nPotwierdzam zapoznanie się z informacją.\n\n………………………\n(podpis)" },
  kartaGodzin: { title: "Karta godzin", text: "KARTA GODZIN\n\nOsoba: {{osoba}}\nUmowa nr {{numer}}, okres: {{od}} – {{do}}\n\nData | Od–do | Liczba godzin | Opis wykonanych czynności\n…………………………………………………………………\n…………………………………………………………………\n…………………………………………………………………\n\nŁącznie godzin: ……\n\nWykonawca ………………………        Zatwierdził ………………………" },
  zgodaRodzica: { title: "Zgoda rodzica lub opiekuna", text: HEAD + "ZGODA RODZICA / OPIEKUNA PRAWNEGO\n\nJa, {{opiekun}}, wyrażam zgodę na wykonywanie przez {{osoba}} (data urodzenia {{urodzony}}) czynności: {{przedmiot}} na rzecz {{organizacja}} w okresie od {{od}} do {{do}}.\n\n………………………\n(podpis rodzica lub opiekuna)" },
  rodoRodzica: { title: "RODO i wizerunek: zgoda rodzica", text: HEAD + "ZGODA NA PRZETWARZANIE DANYCH I WIZERUNKU MAŁOLETNIEGO\n\nJa, {{opiekun}}, wyrażam zgodę na przetwarzanie danych osobowych {{osoba}} przez {{organizacja}} w celu realizacji umowy oraz ☐ wyrażam / ☐ nie wyrażam zgody na wykorzystanie wizerunku w materiałach informacyjnych organizacji. Zgodę mogę wycofać w każdym czasie.\n\n………………………\n(podpis rodzica lub opiekuna)" },
  rachunekWzor: { title: "Rachunek do umowy", text: "RACHUNEK nr {{numer}}\n\ndo umowy {{przedmiot}}\nData: {{data}}\n\nWykonawca: {{osoba}}, PESEL {{pesel}}\nZamawiający: {{organizacja}}, NIP {{nip}}\n\nOpis wykonanych czynności: …………………………\nKwota brutto: {{kwota}}\n\nPotwierdzam wykonanie zlecenia zgodnie z umową.\n\nWykonawca ………………………        Zatwierdził ………………………" },
};

export const MINOR_ONLY: HrDocKind[] = ["zgodaRodzica", "rodoRodzica"];

export function hrTitle(kind: HrDocKind): string { return BODY[kind].title; }

/** Tekst dokumentu z uzupełnionymi danymi; braki zostają jako {{znaczniki}}. */
export function buildHrDocument(kind: HrDocKind, c: HrContext): { title: string; text: string } {
  const vars: TemplateVars = {
    organizacja: c.org.name, nip: c.org.nip ?? "", osoba: `${c.person.firstName} ${c.person.lastName}`, pesel: c.person.pesel, urodzony: c.person.birthDate,
    data: c.date, numer: c.number ?? "", przedmiot: c.subject ?? "", kwota: c.amount ?? "", od: c.from ?? "", do: c.to ?? "", opiekun: c.guardian ?? "",
  };
  return { title: BODY[kind].title, text: fillTemplate(BODY[kind].text, vars) };
}
