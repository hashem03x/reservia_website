import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Seo } from '../components/layout/Seo';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { copy } from '../content/estimateYourProject';
import { calculateEstimate } from '../services/estimatorService';
import type { EstimateRequest, EstimateResult, EstimatorCategory } from '../types/estimator';
import { CategoryStep } from '../components/estimator/CategoryStep';
import { OnGridInputs, onGridDefaultState, onGridIsValid, type OnGridFormState } from '../components/estimator/OnGridInputs';
import { OffGridInputs, offGridDefaultState, offGridIsValid, type OffGridFormState } from '../components/estimator/OffGridInputs';
import { HybridInputs, hybridDefaultState, hybridIsValid, type HybridFormState } from '../components/estimator/HybridInputs';
import { PumpingInputs, pumpingDefaultState, pumpingIsValid, type PumpingFormState } from '../components/estimator/PumpingInputs';
import { ResultStep } from '../components/estimator/ResultStep';
import { QuotationRequestStep } from '../components/estimator/QuotationRequestStep';
import styles from '../components/estimator/Estimator.module.css';

type WizardStep = 'category' | 'inputs' | 'calculating' | 'result' | 'quote';

/** "Estimate Your Solar Project" (/estimate-your-project) - calls the real Deal Engine calculation
 * core via the ERP_SYSTEM backend's public estimator API (src/services/estimatorService.ts).
 * Never computes a price itself - every number shown comes from that API response. */
export default function EstimateYourProject() {
  const { language } = useLanguage();
  const c = copy[language];

  const [step, setStep] = useState<WizardStep>('category');
  const [category, setCategory] = useState<EstimatorCategory | null>(null);
  const [onGrid, setOnGrid] = useState<OnGridFormState>(onGridDefaultState());
  const [offGrid, setOffGrid] = useState<OffGridFormState>(offGridDefaultState());
  const [hybrid, setHybrid] = useState<HybridFormState>(hybridDefaultState());
  const [pumping, setPumping] = useState<PumpingFormState>(pumpingDefaultState());
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [calcError, setCalcError] = useState<'unavailable' | 'error' | null>(null);

  function selectCategory(selected: EstimatorCategory) {
    setCategory(selected);
    setStep('inputs');
  }

  function buildRequest(): EstimateRequest | null {
    if (category === 'On-Grid C&I') return { category, governorate: onGrid.governorate, customerInput: onGrid.input };
    if (category === 'Off-Grid') return { category, governorate: offGrid.governorate, customerInput: offGrid.input };
    if (category === 'Hybrid') return { category, governorate: hybrid.governorate, customerInput: hybrid.input };
    if (category === 'Agriculture Pumping') return { category, customerInput: pumping.input };
    return null;
  }

  function inputsAreValid(): boolean {
    if (category === 'On-Grid C&I') return onGridIsValid(onGrid);
    if (category === 'Off-Grid') return offGridIsValid(offGrid);
    if (category === 'Hybrid') return hybridIsValid(hybrid);
    if (category === 'Agriculture Pumping') return pumpingIsValid(pumping);
    return false;
  }

  async function handleCalculate() {
    const request = buildRequest();
    if (!request) return;
    setStep('calculating');
    setCalcError(null);
    const outcome = await calculateEstimate(request);
    if (outcome.status === 'ok') {
      setResult(outcome.data);
      setStep('result');
    } else {
      setCalcError(outcome.status === 'unavailable' ? 'unavailable' : 'error');
      setStep('inputs');
    }
  }

  function startOver() {
    setCategory(null);
    setOnGrid(onGridDefaultState());
    setOffGrid(offGridDefaultState());
    setHybrid(hybridDefaultState());
    setPumping(pumpingDefaultState());
    setResult(null);
    setCalcError(null);
    setStep('category');
  }

  const stepIndex = step === 'category' ? 0 : step === 'inputs' || step === 'calculating' ? 1 : 2;
  const stepLabels = [c.stepCategory, c.stepDetails, c.stepResult];

  return (
    <>
      <Seo page="estimate" path="/estimate-your-project" />

      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs path="/estimate-your-project" />
          <span className="eyebrow">{c.heroEyebrow}</span>
          <h1>{c.heroTitle}</h1>
          <p className="lead">{c.heroLead}</p>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <ol className={styles.resultActions} aria-label={c.stepCategory} style={{ listStyle: 'none', padding: 0, marginBottom: 20, fontSize: '.9rem', color: 'var(--muted)' }}>
            {stepLabels.map((label, i) => (
              <li key={label} aria-current={i === stepIndex ? 'step' : undefined} style={{ fontWeight: i === stepIndex ? 700 : 400, color: i === stepIndex ? 'var(--navy)' : undefined }}>
                {i + 1}. {label}
              </li>
            ))}
          </ol>

          <div className="panel">
            {step === 'category' && <CategoryStep onSelect={selectCategory} />}

            {(step === 'inputs' || step === 'calculating') && category && (
              <div aria-busy={step === 'calculating'}>
                {category === 'On-Grid C&I' && <OnGridInputs state={onGrid} onChange={setOnGrid} />}
                {category === 'Off-Grid' && <OffGridInputs state={offGrid} onChange={setOffGrid} />}
                {category === 'Hybrid' && <HybridInputs state={hybrid} onChange={setHybrid} />}
                {category === 'Agriculture Pumping' && <PumpingInputs state={pumping} onChange={setPumping} />}

                {calcError === 'unavailable' && (
                  <div className="lp-ok show warn" role="alert">
                    <b>{c.unavailableTitle}</b>
                    <p style={{ marginTop: 6 }}>{c.unavailableBody}</p>
                  </div>
                )}
                {calcError === 'error' && (
                  <div className="lp-ok show err" role="alert">
                    <b>{c.errorTitle}</b>
                    <p style={{ marginTop: 6 }}>{c.errorBody}</p>
                  </div>
                )}

                <div className={styles.resultActions} style={{ marginTop: 16 }}>
                  <button type="button" className="btn ghost" onClick={() => setStep('category')} disabled={step === 'calculating'}>
                    {c.back}
                  </button>
                  <button type="button" className="btn sun" onClick={handleCalculate} disabled={!inputsAreValid() || step === 'calculating'}>
                    {step === 'calculating' ? c.calculating : c.calculate}
                  </button>
                </div>
              </div>
            )}

            {step === 'result' && result && (
              <ResultStep result={result} onEditInputs={() => setStep('inputs')} onStartOver={startOver} onRequestQuote={() => setStep('quote')} />
            )}

            {step === 'quote' && result && <QuotationRequestStep result={result} onBack={() => setStep('result')} />}
          </div>
        </div>
      </section>
    </>
  );
}
