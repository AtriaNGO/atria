import type { OrganizationId } from "./types";
import type { Grosze } from "./money";

export type EquipmentKind = "W" | "ST" | "WNiP";

/** Pozycja ewidencji wyposażenia. Numer: W|ST|WNiP/RRRR/N. */
export interface Equipment {
  id: string; organizationId: OrganizationId; kind: EquipmentKind;
  number: string; name: string; date: string; value: Grosze; location?: string; holder?: string;
  projectId?: string; documentNumber?: string; writtenOff?: string;
}

/** Podpowiedź rodzaju wg progów ze szkicu (do potwierdzenia przez księgową): powyżej 3 500 zł środek trwały, reszta wyposażenie. */
export const FIXED_ASSET_THRESHOLD: Grosze = 350000;
export function suggestEquipmentKind(value: Grosze): EquipmentKind {
  return value > FIXED_ASSET_THRESHOLD ? "ST" : "W";
}

export function nextEquipmentNumber(kind: EquipmentKind, date: string, existing: Pick<Equipment, "kind" | "number">[]): string {
  const year = date.slice(0, 4);
  const re = new RegExp(`^${kind}/${year}/(\\d+)$`);
  const seqs = existing.filter((e) => e.kind === kind).map((e) => re.exec(e.number)?.[1]).filter((x): x is string => !!x).map(Number);
  return `${kind}/${year}/${(seqs.length ? Math.max(...seqs) : 0) + 1}`;
}

export function equipmentTotals(items: Pick<Equipment, "kind" | "value" | "writtenOff">[]): Record<EquipmentKind, Grosze> {
  const t: Record<EquipmentKind, Grosze> = { W: 0, ST: 0, WNiP: 0 };
  for (const e of items) if (!e.writtenOff) t[e.kind] += e.value;
  return t;
}
