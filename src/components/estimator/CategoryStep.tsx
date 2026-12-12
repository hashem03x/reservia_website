import { useLanguage } from '../../i18n/LanguageContext';
import { CATEGORY_CARDS, copy } from '../../content/estimateYourProject';
import type { EstimatorCategory } from '../../types/estimator';
import styles from './Estimator.module.css';

/** Step 1 of the wizard: which of the 4 retail-sized Deal Engine categories the visitor wants. */
export function CategoryStep({ onSelect }: { onSelect: (category: EstimatorCategory) => void }) {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div>
      <h2 className={styles.stepHeading}>{c.chooseCategory}</h2>
      <div className={styles.categoryGrid}>
        {CATEGORY_CARDS.map((card) => (
          <button key={card.category} type="button" className={styles.categoryCard} onClick={() => onSelect(card.category)}>
            <span className={styles.categoryCardTitle}>{card.title[language]}</span>
            <span className={styles.categoryCardDesc}>{card.description[language]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
