import { useState } from "react";
import { isValidNip, type Regime } from "@atria/domain";
import { Button, Card, Field } from "@atria/ui";
import { t } from "@atria/i18n";
import { useStore } from "../store";

const STEPS = [t.onboarding.steps.org, t.onboarding.steps.books, t.onboarding.steps.start] as const;

export function OnboardingPage() {
  const { createOrg, loadSample, orgs, switchOrg } = useStore();
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [blurred, setBlurred] = useState<Record<string, boolean>>({});
  const blur = (k: string) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const [v, setV] = useState({ name: "", nip: "", krs: "", regime: "full" as Regime, fiscalYear: new Date().getFullYear(), sample: false });
  const errs = {
    name: v.name.trim() ? null : t.form.errRequired,
    nip: !v.nip.trim() || isValidNip(v.nip) ? null : t.onboarding.errNip,
    year: Number.isInteger(v.fiscalYear) && v.fiscalYear >= 2000 && v.fiscalYear <= 2100 ? null : t.onboarding.errYear,
  };
  const stepOk = step === 0 ? !errs.name && !errs.nip : step === 1 ? !errs.year : true;
  const next = () => {
    if (!stepOk) { setTouched(true); setTimeout(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(), 0); return; }
    setStep(step + 1);
  };
  const finish = () => createOrg({ name: v.name.trim(), nip: v.nip.replace(/\D/g, ""), krs: v.krs.trim(), regime: v.regime, fiscalYear: v.fiscalYear }, v.sample);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <svg className="cover" viewBox="0 0 560 150" aria-hidden="true" focusable="false">
        <rect className="b2" x="388" y="-12" width="180" height="174" rx="22" />
        <rect className="b3" x="300" y="32" width="72" height="100" rx="16" />
        <rect className="b1" x="336" y="-12" width="36" height="36" rx="16" />
        <rect className="b4" x="496" y="118" width="56" height="44" rx="16" />
        <g className="cut"><line x1="414" y1="116" x2="478" y2="34" /><line x1="478" y1="34" x2="530" y2="106" /><line x1="530" y1="106" x2="414" y2="116" />
          <circle cx="478" cy="34" r="4" /><circle cx="530" cy="106" r="4" /><circle cx="414" cy="116" r="8" /></g>
      </svg>
      <h1>{t.onboarding.title}</h1>
      <p className="lead" style={{ color: "var(--ink-2)" }}>{t.onboarding.lead}</p>

      {step === 0 && (
        <Card>
          <h2 className="h3">{t.onboarding.sampleTitle}</h2>
          <p>{t.onboarding.sampleText}</p>
          <div className="actions"><Button variant="line" onClick={() => void loadSample("full")}>{t.onboarding.sampleCta}</Button><Button variant="line" onClick={() => void loadSample("uepik")}>{t.onboarding.sampleUepikCta}</Button></div>
        </Card>
      )}

      <ol aria-label={t.onboarding.progress} style={{ display: "flex", gap: 8, listStyle: "none", padding: 0, margin: "24px 0" }}>
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} style={{ flex: 1 }}>
            <div className="at-bar" role="progressbar" aria-label={`${t.onboarding.progress}: ${i + 1}`} aria-valuemin={0} aria-valuemax={1} aria-valuenow={i <= step ? 1 : 0}><span style={{ width: i <= step ? "100%" : "0" }} /></div>
            <div className="muted">{i + 1}. {s}</div>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <>
          <Field label={t.onboarding.name} autoComplete="organization" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={touched || blurred.name ? errs.name : null} forceShow={touched} onBlur={blur("name")} />
          <Field label={t.onboarding.nip} hint={t.onboarding.nipHint} inputMode="numeric" value={v.nip} onChange={(e) => setV({ ...v, nip: e.target.value })} error={touched || blurred.nip ? errs.nip : null} forceShow={touched} onBlur={blur("nip")} />
          <Field label={t.onboarding.krs} hint={t.onboarding.optional} inputMode="numeric" value={v.krs} onChange={(e) => setV({ ...v, krs: e.target.value })} />
        </>
      )}
      {step === 1 && (
        <fieldset style={{ border: 0, padding: 0 }}>
          <legend style={{ font: "600 14px var(--font-sans)", marginBottom: 8 }}>{t.onboarding.regime}</legend>
          {([["full", t.onboarding.full, t.onboarding.fullHint], ["uepik", t.onboarding.uepik, t.onboarding.uepikHint]] as const).map(([id, label, hint]) => (
            <label key={id} className="at-card" style={{ display: "flex", gap: 12, marginBottom: 12, cursor: "pointer" }}>
              <input type="radio" name="regime" checked={v.regime === id} onChange={() => setV({ ...v, regime: id })} />
              <span><strong>{label}</strong><br /><span style={{ color: "var(--ink-2)" }}>{hint}</span></span>
            </label>
          ))}
          <Field label={t.onboarding.year} type="number" mono value={v.fiscalYear} onChange={(e) => setV({ ...v, fiscalYear: Number(e.target.value) })} error={touched || blurred.year ? errs.year : null} onBlur={blur("year")} />
        </fieldset>
      )}
      {step === 2 && (
        <fieldset style={{ border: 0, padding: 0 }}>
          <legend style={{ font: "600 14px var(--font-sans)", marginBottom: 8 }}>{t.onboarding.startWith}</legend>
          {([[false, t.onboarding.empty, t.onboarding.emptyHint], [true, t.onboarding.withSample, t.onboarding.withSampleHint]] as const).map(([val, label, hint]) => (
            <label key={String(val)} className="at-card" style={{ display: "flex", gap: 12, marginBottom: 12, cursor: "pointer" }}>
              <input type="radio" name="sample" checked={v.sample === val} onChange={() => setV({ ...v, sample: val })} />
              <span><strong>{label}</strong><br /><span style={{ color: "var(--ink-2)" }}>{hint}</span></span>
            </label>
          ))}
        </fieldset>
      )}

      <div className="actions">
        {step < 2 ? <Button variant="accent" onClick={next}>{t.onboarding.next}</Button> : <Button variant="accent" onClick={finish}>{t.onboarding.finish}</Button>}
        {step > 0 && <Button variant="line" onClick={() => setStep(step - 1)}>{t.onboarding.back}</Button>}
        {orgs.length > 0 && step === 0 && <Button variant="line" onClick={() => switchOrg(orgs[0].id)}>{t.form.cancel}</Button>}
      </div>
    </div>
  );
}
