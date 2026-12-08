/** Wzory dokumentów: czysty tekst ze znacznikami {{nazwa}}. Nigdy nie przechowujemy ani nie renderujemy HTML od użytkownika. */
export const TEMPLATE_IDS = ["blank", "letter", "statement", "certificate", "note", "protocol", "resolution", "volunteer", "volunteerCert", "donation", "attendance", "proxy", "image"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type TemplateVars = Record<string, string>;

/** Podstawia znaczniki. Nieznany znacznik zostaje w tekście, żeby było go widać i można go uzupełnić ręcznie. */
export function fillTemplate(body: string, vars: TemplateVars): string {
  return body.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (m, k: string) => (vars[k] !== undefined && vars[k] !== "" ? vars[k] : m));
}

/** Znaczniki, które nie zostały uzupełnione. */
export function unfilledMarkers(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)].map((m) => m[1]))];
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Dokument HTML, który otwiera się w Wordzie i innych edytorach. Cały tekst użytkownika jest zamieniany na bezpieczny. */
export function toWordHtml(title: string, text: string): string {
  const paras = text.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
  return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.5}</style></head><body>${paras}</body></html>`;
}
