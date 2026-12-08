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
  entries: Entry[];
  projectId?: string;
}
