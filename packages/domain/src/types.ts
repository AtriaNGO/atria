import type { Grosze } from "./money";

export type OrganizationId = string;
export type DocKind = "FZ" | "WB";

export interface Account { number: string; name: string; }

export interface Entry { debit: string; credit: string; amount: Grosze; }

export interface Document {
  id: string;
  organizationId: OrganizationId;
  kind: DocKind;
  number: string;
  date: string; // RRRR-MM-DD
  counterparty: string;
  description: string;
  amount: Grosze;
  paid: boolean;
  entries: Entry[];
}
