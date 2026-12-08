export type ContractNumberKind = "zlecenie" | "dzielo" | "volunteer";
const CP: Record<ContractNumberKind, string> = { zlecenie: "UZ", dzielo: "UD", volunteer: "PW" };

function maxSeq(re: RegExp, existing: string[]): number {
  const seqs = existing.map((n) => re.exec(n)?.[1]).filter((x): x is string => !!x).map(Number);
  return seqs.length ? Math.max(...seqs) : 0;
}

/** Numer umowy: UZ|UD|PW/RRRR/N, kolejny w roku. */
export function nextContractNumber(kind: ContractNumberKind, date: string, existing: string[]): string {
  const year = date.slice(0, 4);
  return `${CP[kind]}/${year}/${maxSeq(new RegExp(`^${CP[kind]}/${year}/([0-9]+)$`), existing) + 1}`;
}

/** Numer rachunku do umowy: RRRR/MM/N, kolejny w miesiącu. */
export function nextBillNumber(date: string, existing: string[]): string {
  const ym = date.slice(0, 7).replace("-", "/");
  return `${ym}/${maxSeq(new RegExp(`^${ym}/([0-9]+)$`), existing) + 1}`;
}
