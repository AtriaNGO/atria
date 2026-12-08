import type { Application, ApplicationStatus } from "./types";
import type { Grosze } from "./money";

export const STATUS_ORDER: ApplicationStatus[] = ["draft", "submitted", "awarded", "rejected"];

/** Podsumowanie wniosków: liczba i suma kwot w każdym statusie. */
export function applicationSummary(apps: Pick<Application, "status" | "amount">[]): Record<ApplicationStatus, { count: number; sum: Grosze }> {
  const out = Object.fromEntries(STATUS_ORDER.map((s) => [s, { count: 0, sum: 0 }])) as Record<ApplicationStatus, { count: number; sum: Grosze }>;
  for (const a of apps) { out[a.status].count += 1; out[a.status].sum += a.amount; }
  return out;
}

/** Wniosek można zamienić w projekt tylko wtedy, gdy został przyznany i jeszcze nie ma projektu. */
export const canCreateProject = (a: Pick<Application, "status" | "projectId">) => a.status === "awarded" && !a.projectId;
