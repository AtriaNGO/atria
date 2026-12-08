import { useRef, useState } from "react";
import type { Regime } from "@atria/domain";
import { Button } from "@atria/ui";
import { t } from "@atria/i18n";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "../store";

const noMotion = () => typeof matchMedia === "function" && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off");

function FullArt() {
  return (
    <div className="ob-art ob-art-full" aria-hidden="true">
      <div className="ob-led-head"><span>Wn</span><span>Ma</span></div>
      {[["401", "201"], ["202", "700"], ["130", "240"]].map(([a, b], i) => (
        <div className="ob-led-row" key={a} style={{ "--i": i } as React.CSSProperties}>
          <span className="ob-chip">{a}</span><i className="ob-led-bar" /><i className="ob-led-bar r" /><span className="ob-chip">{b}</span>
        </div>
      ))}
      <div className="ob-led-sum"><span>Σ</span><i /><b><Check size={14} strokeWidth={3} /></b><i /><span>Σ</span></div>
    </div>
  );
}

function SimpleArt() {
  return (
    <div className="ob-art ob-art-simple" aria-hidden="true">
      {[["+", "in", 86], ["−", "out", 54], ["−", "out", 32]].map(([sign, kind, w], i) => (
        <div className={`ob-flow ${kind}`} key={i} style={{ "--i": i, "--w": `${w}%` } as React.CSSProperties}>
          <b>{sign}</b><i />
        </div>
      ))}
      <div className="ob-flow total" style={{ "--i": 3, "--w": "62%" } as React.CSSProperties}><b>=</b><i /></div>
    </div>
  );
}

export function OnboardingPage() {
  const { createOrg, loadSample, orgs, switchOrg } = useStore();
  const [picked, setPicked] = useState<Regime | null>(null);
  const busy = useRef(false);

  const pick = (regime: Regime) => {
    if (busy.current) return;
    busy.current = true;
    setPicked(regime);
    const go = () => void createOrg({ name: t.onboarding.defaultName, nip: "", krs: "", regime, fiscalYear: new Date().getFullYear() }, false);
    if (noMotion()) go(); else setTimeout(go, 900);
  };

  const cards = [
    { id: "full" as const, title: t.onboarding.pickFull, hint: t.onboarding.pickFullHint, art: <FullArt /> },
    { id: "uepik" as const, title: t.onboarding.pickUepik, hint: t.onboarding.pickUepikHint, art: <SimpleArt /> },
  ];

  return (
    <div className="ob" data-picked={picked ?? undefined}>
      <header className="ob-head">
        <h1>{t.onboarding.title}</h1>
        <p className="ob-lead">{t.onboarding.lead}</p>
      </header>

      <div className="ob-cards">
        {cards.map((c, i) => (
          <button key={c.id} type="button" className="ob-card" data-kind={c.id} data-state={picked === c.id ? "picked" : picked ? "dim" : undefined} style={{ "--d": `${0.12 + i * 0.14}s` } as React.CSSProperties} aria-label={`${c.title}. ${c.hint}`} onClick={() => pick(c.id)} disabled={!!picked && picked !== c.id}>
            {c.art}
            <span className="ob-card-title">{c.title}</span>
            <span className="ob-card-hint">{c.hint}</span>
            <span className="ob-card-go">{picked === c.id ? t.onboarding.pickBusy : <>{t.onboarding.pickGo}<ArrowRight size={18} aria-hidden="true" /></>}</span>
            {picked === c.id && <span className="ob-done" aria-hidden="true"><Check size={34} strokeWidth={3} /></span>}
          </button>
        ))}
      </div>

      <div className="ob-sample" role="group" aria-label={t.onboarding.sampleTitle}>
        <span>{t.onboarding.sampleLead}</span>
        <div className="actions">
          <Button variant="line" onClick={() => void loadSample("full")}>{t.onboarding.sampleCta}</Button>
          <Button variant="line" onClick={() => void loadSample("uepik")}>{t.onboarding.sampleUepikCta}</Button>
          {orgs.length > 0 && <Button variant="line" onClick={() => switchOrg(orgs[0].id)}>{t.form.cancel}</Button>}
        </div>
      </div>
    </div>
  );
}
