import { formatMoney } from "@atria/domain";

export const pl = {
  app: { name: "Atria", skip: "Przejdź do treści", demo: "Wersja demo. Nie wpisuj prawdziwych danych osobowych.", example: "Przykład" },
  nav: {
    groups: { start: "Start", books: "Księgowość", grants: "Dotacje" },
    dashboard: "Pulpit", documents: "Dokumenty księgowe", trial: "Obroty i salda (ZOiS)",
    menu: "Menu", close: "Zamknij menu", theme: "Zmień motyw",
  },
  documents: {
    title: "Dokumenty księgowe", lead: "Faktury i wyciągi tej organizacji.", add: "Dodaj fakturę",
    emptyTitle: "Nie ma jeszcze dokumentów", emptyText: "Dodaj pierwszą fakturę kosztową, a zaksięgujemy ją za ciebie.",
    cols: { number: "Numer", date: "Data", counterparty: "Kontrahent", amount: "Kwota", status: "Stan" },
    paid: "Zapłacona", unpaid: "Do zapłaty", pay: "Zapłać",
  },
  form: {
    title: "Nowa faktura kosztowa", counterparty: "Kontrahent", number: "Numer faktury", date: "Data", amount: "Kwota brutto",
    amountHint: "Wpisz kwotę z przecinkiem, np. 1 230,00", save: "Zaksięguj fakturę", cancel: "Anuluj",
    errRequired: "Uzupełnij to pole.", errAmount: "Wpisz kwotę większą od zera, np. 1 230,00.",
  },
  trial: {
    title: "Obroty i salda (ZOiS)", lead: "Stany kont wynikające z zaksięgowanych dokumentów.",
    cols: { account: "Konto", name: "Nazwa", debit: "Obroty Wn", credit: "Obroty Ma", balance: "Saldo" },
    emptyTitle: "Brak zapisów", emptyText: "Konta pojawią się, gdy zaksięgujesz pierwszy dokument.",
  },
  toast: { added: "Faktura zaksięgowana.", paid: "Faktura oznaczona jako zapłacona." },
} as const;

export type Messages = typeof pl;
export const t = pl;
export { formatMoney };

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
