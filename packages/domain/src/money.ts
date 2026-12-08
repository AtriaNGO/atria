/** Kwoty jako liczby całkowite w groszach. */
export type Grosze = number;

export function parseMoney(input: string): Grosze | null {
  const s = input.replace(/[\s\u00a0zł]/g, "").replace("−", "-").replace(",", ".");
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

export function formatMoney(g: Grosze): string {
  const sign = g < 0 ? "−" : "";
  const abs = Math.abs(g);
  const zl = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const gr = (abs % 100).toString().padStart(2, "0");
  return `${sign}${zl},${gr}\u00a0zł`;
}
