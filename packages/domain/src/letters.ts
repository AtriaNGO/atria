import type { OrganizationId } from "./types";

export type LetterDirection = "out" | "in";

/** Pismo w rejestrze korespondencji. Wychodzące: BS/RRRR/N, przychodzące: WP/RRRR/N. */
export interface Letter {
  id: string; organizationId: OrganizationId; direction: LetterDirection;
  number: string; date: string; party: string; subject: string;
  replyDue?: string; replied?: boolean; note?: string;
}

const PREFIX: Record<LetterDirection, string> = { out: "BS", in: "WP" };

export function nextLetterNumber(direction: LetterDirection, date: string, existing: Pick<Letter, "direction" | "number">[]): string {
  const year = date.slice(0, 4);
  const re = new RegExp(`^${PREFIX[direction]}/${year}/(\\d+)$`);
  const seqs = existing.filter((l) => l.direction === direction).map((l) => re.exec(l.number)?.[1]).filter((x): x is string => !!x).map(Number);
  return `${PREFIX[direction]}/${year}/${(seqs.length ? Math.max(...seqs) : 0) + 1}`;
}

/** Pisma przychodzące z terminem odpowiedzi, na które jeszcze nie odpowiedziano. */
export function letterReplyDeadlines(letters: Letter[], today: string): { id: string; date: string; label: string; overdue: boolean }[] {
  return letters
    .filter((l) => l.direction === "in" && l.replyDue && !l.replied)
    .map((l) => ({ id: l.id, date: l.replyDue!, label: `${l.number} ${l.party}: ${l.subject}`, overdue: l.replyDue! < today }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
