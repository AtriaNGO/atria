import type { Grosze } from "./money";

export type OrganizationId = string;
export type DocKind = "FZ" | "UZ" | "FS" | "WB" | "RK" | "PK" | "BO";
export type Regime = "full" | "uepik";

export interface Account { number: string; name: string }
export interface Entry { debit: string; credit: string; amount: Grosze }

/** Operacja wyciągu bankowego lub raportu kasowego. */
export type OperationKind =
  | "zapFZ" | "wypUZ" | "wplFS" | "dotacja" | "darowizna" | "zus" | "pit" | "oplata"
  | "odsetki" | "wydatek" | "zwrot" | "doKasy" | "doBanku" | "inne";

export interface Operation {
  kind: OperationKind;
  amount: Grosze;
  /** Dla "inne": konto i kierunek. */
  account?: string;
  inflow?: boolean;
  costAccount?: string;
}

/** UEPiK (załącznik 1 do rozporządzenia MF z 22.10.2018): rodzaj przychodu (kol. 7–9) i kosztu (kol. 11–12). */
export type UepikRevenue = "nonpaid" | "paid" | "other";
export type UepikCost = "deductible" | "nondeductible";
export interface UepikData { revenue?: UepikRevenue; cost?: UepikCost; address?: string; /** Przychód jest darowizną (rejestr darowizn). */ donation?: boolean }

export interface Document {
  id: string;
  organizationId: OrganizationId;
  kind: DocKind;
  number: string;
  date: string; // RRRR-MM-DD, data księgowania
  counterparty: string;
  description: string;
  amount: Grosze;
  paid: boolean;
  /** Termin płatności faktury (RRRR-MM-DD), opcjonalny. */
  dueDate?: string;
  entries: Entry[];
  projectId?: string;
  lineId?: string;
  /** Rozliczenie delegacji (PK): do wypłaty osobie; po wypłacie dochodzi zapis Wn 234 / Ma konto bankowe. */
  delegation?: boolean;
  /** Wpis uproszczonej ewidencji (bez dekretów). Gdy ustawione, `entries` jest puste. */
  uepik?: UepikData;
  /** Rachunek do umowy (dokument UZ): kwoty do zestawienia ZUS i PIT. */
  payroll?: { personId: string; gross: Grosze; employeeZus: Grosze; pit: Grosze; employerZus: Grosze; net: Grosze };
}

export interface Organization {
  id: OrganizationId;
  name: string;
  nip: string;
  krs: string;
  regime: Regime;
  fiscalYear: number;
  example: boolean;
  /** Wersja danych przykładowych (tylko organizacje przykładowe). */
  sampleVersion?: number;
  /** Informacja dodatkowa do sprawozdania rocznego (wolny tekst). */
  reportNotes?: string;
  /** Papier firmowy: nagłówek i stopka dokumentów z edytora wzorów. */
  letterhead?: string;
  letterFooter?: string;
  /** Pozycje menu bocznego ukryte w ustawieniach (ścieżki, np. "/kasa"). */
  navHidden?: string[];
}

/** Walidacja NIP: 10 cyfr, wagi 6,5,7,2,3,4,5,6,7, suma mod 11 = cyfra kontrolna. */
export function isValidNip(nip: string): boolean {
  const d = nip.replace(/[\s-]/g, "");
  if (!/^\d{10}$/.test(d)) return false;
  const w = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  const sum = w.reduce((s, x, i) => s + x * Number(d[i]), 0) % 11;
  return sum !== 10 && sum === Number(d[9]);
}

/** plan = kwota po przesunięciach; base = kwota z umowy (od niej liczy się dozwolony zakres przesunięć). */
export interface BudgetLine { id: string; name: string; plan: Grosze; base?: Grosze }
export interface Indicator { id: string; name: string; target: number; achieved: number; /** Minimalny próg realizacji w % (domyślnie 80). */ threshold?: number }
export type ContributionKind = "financial" | "personal" | "inkind";
/** Wkład własny: finansowy, osobowy (praca) lub rzeczowy. Kwota w groszach. */
export interface Contribution { id: string; kind: ContributionKind; description: string; amount: Grosze; date: string }
export interface Project {
  id: string; organizationId: OrganizationId; name: string; funder: string; grant: Grosze;
  start: string; end: string; shiftPercent: number; shiftMode: "change" | "increase"; lines: BudgetLine[];
  indicators?: Indicator[]; contributions?: Contribution[];
}

export type ApplicationStatus = "draft" | "submitted" | "awarded" | "rejected";
/** Wniosek grantowy. Po przyznaniu można z niego utworzyć projekt (projectId wskazuje powstały projekt). */
export interface Application {
  id: string; organizationId: OrganizationId; name: string; funder: string; amount: Grosze;
  status: ApplicationStatus; resultDate?: string; projectId?: string;
}

/** Osoba z umową (dane osobowe: w demie wyłącznie przykładowe). PESEL tylko tutaj, nie w dowodach księgowych. */
export interface Person {
  id: string; organizationId: OrganizationId; firstName: string; lastName: string; pesel: string; birthDate: string;
  zus: "exempt" | "healthOnly" | "full";
  /** Funkcja w organizacji (np. koordynatorka, instruktor, wolontariusz). */
  role?: string;
  /** Rodzic lub opiekun, wymagany dla osoby niepełnoletniej. */
  guardian?: string;
}
