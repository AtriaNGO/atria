import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import { setSheetTexts } from "@atria/ui";
import { t } from "@atria/i18n";

setSheetTexts(t.sheet);

createRoot(document.getElementById("root")!).render(
  <StrictMode><HashRouter><App /></HashRouter></StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => { void navigator.serviceWorker.register("sw.js").catch(() => undefined); });
}
