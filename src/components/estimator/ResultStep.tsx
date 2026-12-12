import { useMemo } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { copy } from '../../content/estimateYourProject';
import type { EstimateResult } from '../../types/estimator';
import styles from './Estimator.module.css';

function useEgpFormat(lang: 'en' | 'ar') {
  return useMemo(() => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { maximumFractionDigits: 0 }), [lang]);
}

export function ResultStep({
  result,
  onEditInputs,
  onStartOver,
  onRequestQuote,
}: {
  result: EstimateResult;
  onEditInputs: () => void;
  onStartOver: () => void;
  onRequestQuote: () => void;
}) {
  const { language } = useLanguage();
  const c = copy[language];
  const egp = useEgpFormat(language);

  return (
    <div>
      <h2 className={styles.stepHeading}>{c.resultTitle}</h2>

      <div className={styles.resultHero}>
        <span className={styles.resultHeroLabel}>{c.priceLabel}</span>
        <span className={styles.resultHeroValue}>
          {result.estimatedTotalPriceInclVatEgp != null ? `EGP ${egp.format(result.estimatedTotalPriceInclVatEgp)}` : '—'}
        </span>
        <span className="hint">{c.priceInclVatNote}</span>
      </div>

      {result.systemCapacityKwp != null && (
        <p className={styles.resultLine}>
          <strong>{c.capacityLabel}:</strong> {result.systemCapacityKwp} kWp
        </p>
      )}

      {result.equipment.length > 0 && (
        <div className={styles.equipmentBlock}>
          <h3 className={styles.subHeading}>{c.equipmentTitle}</h3>
          <ul className={styles.equipmentList}>
            {result.equipment.map((line, i) => (
              <li key={i}>
                <span>{line.component}</span>
                {line.description && <span className={styles.equipmentDesc}> — {line.description}</span>}
                <span className={styles.equipmentQty}>
                  {line.qty} {line.unit || ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.feasibility?.type === 'on-grid' && (
        <div className={styles.savingsBlock}>
          <h3 className={styles.subHeading}>{c.savingsTitle}</h3>
          {result.feasibility.paybackLabel && (
            <p className={styles.resultLine}>
              <strong>{c.paybackLabel}:</strong> {result.feasibility.paybackLabel}
            </p>
          )}
          {result.feasibility.yearlyGenerationCoveragePct != null && (
            <p className={styles.resultLine}>
              <strong>{c.coverageLabel}:</strong> {result.feasibility.yearlyGenerationCoveragePct}%
            </p>
          )}
        </div>
      )}

      {result.feasibility?.type === 'hybrid' && result.feasibility.paybackYears != null && (
        <div className={styles.savingsBlock}>
          <h3 className={styles.subHeading}>{c.savingsTitle}</h3>
          <p className={styles.resultLine}>
            <strong>{c.paybackLabel}:</strong> {result.feasibility.paybackYears} {language === 'ar' ? 'سنة' : 'years'}
          </p>
        </div>
      )}

      {result.dieselComparison && (
        <div className={styles.savingsBlock}>
          <h3 className={styles.subHeading}>{c.dieselTitle}</h3>
          <p className="hint">{c.dieselBody}</p>
          {result.dieselComparison.paybackLabel && (
            <p className={styles.resultLine}>
              <strong>{c.paybackLabel}:</strong> {result.dieselComparison.paybackLabel}
            </p>
          )}
          {result.dieselComparison.twentyFiveYearNetSavingsEgp != null && (
            <p className={styles.resultLine}>
              EGP {egp.format(result.dieselComparison.twentyFiveYearNetSavingsEgp)} {language === 'ar' ? 'توفير على مدى 25 عامًا' : '25-year net savings'}
            </p>
          )}
        </div>
      )}

      <div className={styles.limitationsBox}>
        <h3 className={styles.subHeading}>{c.limitationsTitle}</h3>
        <p>{c.limitationsBody}</p>
      </div>

      <p className={styles.disclaimer} role="note">{c.disclaimer}</p>

      <div className={styles.resultActions}>
        <button type="button" className="btn sun" onClick={onRequestQuote}>
          {c.requestQuoteCta}
        </button>
        <button type="button" className="btn ghost" onClick={onEditInputs}>
          {c.editInputs}
        </button>
        <button type="button" className="btn ghost" onClick={onStartOver}>
          {c.startOver}
        </button>
      </div>
    </div>
  );
}
