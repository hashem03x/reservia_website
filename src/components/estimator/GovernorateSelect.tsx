import { useLanguage } from '../../i18n/LanguageContext';
import { EGYPT_GOVERNORATES, copy } from '../../content/estimateYourProject';

/** The English value sent to the API must match backend/server/utils/commercial/regions.js's GOVERNORATE_TO_REGION keys exactly - see content/estimateYourProject.ts's header comment. */
export function GovernorateSelect({ id, value, onChange, error }: { id: string; value: string; onChange: (value: string) => void; error?: string | null }) {
  const { language } = useLanguage();
  const c = copy[language];
  return (
    <div className="field">
      <label htmlFor={id}>{c.governorateLabel}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={`${id}_h`}>
        <option value="" disabled>
          {language === 'ar' ? 'اختر المحافظة' : 'Select a governorate'}
        </option>
        {EGYPT_GOVERNORATES.map((g) => (
          <option key={g.value} value={g.value}>
            {g.label[language]}
          </option>
        ))}
      </select>
      <span className="hint" id={`${id}_h`}>{c.governorateHint}</span>
      {error && <p className="ferr">{error}</p>}
    </div>
  );
}
