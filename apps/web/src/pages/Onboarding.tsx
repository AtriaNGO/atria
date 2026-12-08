import { useState } from "react";
import { isValidNip, type Regime } from "@atria/domain";
import { Button, Field } from "@atria/ui";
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

  const choice = (name: string, checked: boolean, onChange: () => void, label: string, hint: string) => (
    <label className="ob-choice" data-checked={checked || undefined}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <span className="ob-radio" aria-hidden="true" />
      <span className="ob-choice-text"><strong>{label}</strong><span>{hint}</span></span>
    </label>
  );

  return (
    <div className="ob">
      <header className="ob-head">
        <p className="ob-eyebrow">{step + 1} / {STEPS.length} · {STEPS[step]}</p>
        <h1>{t.onboarding.title}</h1>
        <p className="ob-lead">{t.onboarding.lead}</p>
      </header>

      <ol className="ob-steps" aria-label={t.onboarding.progress}>
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} data-state={i < step ? "done" : i === step ? "now" : "todo"}>
            <div className="at-bar" role="progressbar" aria-label={`${t.onboarding.progress}: ${i + 1}`} aria-valuemin={0} aria-valuemax={1} aria-valuenow={i <= step ? 1 : 0}><span style={{ width: i <= step ? "100%" : "0" }} /></div>
            <span className="ob-step-label"><b>{i + 1}</b>{s}</span>
          </li>
        ))}
      </ol>

      <div className="ob-panel">
        {step === 0 && (
          <>
            <Field label={t.onboarding.name} autoComplete="organization" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={touched || blurred.name ? errs.name : null} forceShow={touched} onBlur={blur("name")} />
            <div className="ob-row">
              <Field label={t.onboarding.nip} hint={t.onboarding.nipHint} inputMode="numeric" value={v.nip} onChange={(e) => setV({ ...v, nip: e.target.value })} error={touched || blurred.nip ? errs.nip : null} forceShow={touched} onBlur={blur("nip")} />
              <Field label={t.onboarding.krs} hint={t.onboarding.optional} inputMode="numeric" value={v.krs} onChange={(e) => setV({ ...v, krs: e.target.value })} />
            </div>
          </>
        )}
        {step === 1 && (
          <fieldset className="ob-fieldset">
            <legend>{t.onboarding.regime}</legend>
            {choice("regime", v.regime === "full", () => setV({ ...v, regime: "full" }), t.onboarding.full, t.onboarding.fullHint)}
            {choice("regime", v.regime === "uepik", () => setV({ ...v, regime: "uepik" }), t.onboarding.uepik, t.onboarding.uepikHint)}
            <Field label={t.onboarding.year} type="number" mono value={v.fiscalYear} onChange={(e) => setV({ ...v, fiscalYear: Number(e.target.value) })} error={touched || blurred.year ? errs.year : null} onBlur={blur("year")} />
          </fieldset>
        )}
        {step === 2 && (
          <fieldset className="ob-fieldset">
            <legend>{t.onboarding.startWith}</legend>
            {choice("sample", !v.sample, () => setV({ ...v, sample: false }), t.onboarding.empty, t.onboarding.emptyHint)}
            {choice("sample", v.sample, () => setV({ ...v, sample: true }), t.onboarding.withSample, t.onboarding.withSampleHint)}
          </fieldset>
        )}

        <div className="actions ob-actions">
          {step < 2 ? <Button variant="accent" onClick={next}>{t.onboarding.next}</Button> : <Button variant="accent" onClick={finish}>{t.onboarding.finish}</Button>}
          {step > 0 && <Button variant="line" onClick={() => setStep(step - 1)}>{t.onboarding.back}</Button>}
          {orgs.length > 0 && step === 0 && <Button variant="line" onClick={() => switchOrg(orgs[0].id)}>{t.form.cancel}</Button>}
        </div>
      </div>

      {step === 0 && (
        <aside className="ob-sample" aria-labelledby="ob-sample-h">
          <div>
            <h2 id="ob-sample-h">{t.onboarding.sampleTitle}</h2>
            <p>{t.onboarding.sampleText}</p>
          </div>
          <div className="actions"><Button variant="line" onClick={() => void loadSample("full")}>{t.onboarding.sampleCta}</Button><Button variant="line" onClick={() => void loadSample("uepik")}>{t.onboarding.sampleUepikCta}</Button></div>
        </aside>
      )}
    </div>
  );
}
