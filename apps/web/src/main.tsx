import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import { Component, type ReactNode } from "react";

/** Ostatnia linia obrony: błąd poza stroną (np. w magazynie danych) nie zostawia pustego ekranu. Tekst na sztywno, bo słownik też mógł zawieść. */
class RootBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" style={{ padding: 24 }}><h1>Coś poszło nie tak</h1><p>Twoje dane są bezpieczne w tej przeglądarce. Odśwież stronę i spróbuj ponownie.</p><button type="button" className="at-btn at-btn-accent" onClick={() => location.reload()}>Odśwież stronę</button></div>;
  }
}
import { setSheetTexts } from "@atria/ui";
import { t } from "@atria/i18n";

setSheetTexts(t.sheet);

/** Odrzucony zapis nie może wyglądać jak sukces: pokazujemy komunikat i nie ukrywamy go samoczynnie. */
window.addEventListener("unhandledrejection", () => {
  let box = document.getElementById("save-error");
  if (!box) {
    box = document.createElement("div");
    box.id = "save-error";
    box.setAttribute("role", "alert");
    box.className = "demo-banner";
    document.body.prepend(box);
  }
  box.textContent = t.common.saveFailed;
});

createRoot(document.getElementById("root")!).render(
  <StrictMode><RootBoundary><HashRouter><App /></HashRouter></RootBoundary></StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => { void navigator.serviceWorker.register("sw.js").catch(() => undefined); });
}
