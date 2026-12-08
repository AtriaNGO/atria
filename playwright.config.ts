import { defineConfig } from "@playwright/test";

/** Testy E2E używają zainstalowanego Chrome (channel), bez pobierania przeglądarek. Uruchomienie: pnpm e2e */
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  // Dane przykładowe z całego roku są ciężkie: dwa procesy naraz, żeby testy nie przekraczały czasu.
  workers: 2,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4173", channel: "chrome", locale: "pl-PL", trace: "retain-on-failure" },
  webServer: { command: "pnpm --filter @atria/web exec vite preview --port 4173 --strictPort", url: "http://localhost:4173", reuseExistingServer: true, timeout: 60_000 },
});
