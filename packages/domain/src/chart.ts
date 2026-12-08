import type { Account } from "./types";

/** Domyślny plan kont NGO (zespoły 0–8). Organizacja może go rozszerzać o analitykę. */
export const DEFAULT_CHART: Account[] = [
  { number: "011", name: "Środki trwałe" },
  { number: "013", name: "Wartości niematerialne i prawne" },
  { number: "100", name: "Kasa" },
  { number: "130", name: "Rachunek bankowy" },
  { number: "201", name: "Rozrachunki z odbiorcami" },
  { number: "202", name: "Rozrachunki z dostawcami" },
  { number: "226", name: "Rozrachunki z tytułu PIT" },
  { number: "227", name: "Rozrachunki z tytułu ZUS" },
  { number: "230", name: "Rozrachunki z tytułu wynagrodzeń" },
  { number: "234", name: "Rozrachunki z tytułu delegacji" },
  { number: "300", name: "Rozliczenie zakupu" },
  { number: "401-01", name: "Koszty działalności statutowej – zużycie i usługi" },
  { number: "401-02", name: "Koszty działalności statutowej – pozostałe" },
  { number: "402-01", name: "Koszty administracyjne" },
  { number: "402-02", name: "Opłaty bankowe" },
  { number: "404", name: "Wynagrodzenia" },
  { number: "405", name: "Ubezpieczenia społeczne i inne świadczenia" },
  { number: "409", name: "Pozostałe koszty" },
  { number: "700", name: "Przychody działalności statutowej nieodpłatnej" },
  { number: "701-01", name: "Składki członkowskie" },
  { number: "701-02", name: "Darowizny" },
  { number: "702", name: "Przychody działalności odpłatnej" },
  { number: "740", name: "Dotacje" },
  { number: "750", name: "Przychody finansowe" },
  { number: "755", name: "Odsetki" },
  { number: "760", name: "Pozostałe przychody operacyjne" },
  { number: "765", name: "Pozostałe koszty operacyjne" },
  { number: "851", name: "Rozliczenie wyniku" },
  { number: "860", name: "Wynik finansowy" },
  { number: "870", name: "Podatek dochodowy" },
  { number: "XXX", name: "Konto techniczne bilansu otwarcia" },
];

export const accountName = (chart: Account[], n: string) => chart.find((a) => a.number === n)?.name ?? n;
