import { useLanguage } from '../../i18n/LanguageContext';
import { copy } from '../../content/estimateYourProject';
import { NumberField } from '../calculator/EnergyInputs';
import { GovernorateSelect } from './GovernorateSelect';
import type { ApplianceRow, OffGridCustomerInput } from '../../types/estimator';
import styles from './Estimator.module.css';

export interface OffGridFormState {
  governorate: string;
  input: OffGridCustomerInput;
}

const DEFAULT_APPLIANCES: ApplianceRow[] = [
  { description: 'Lighting', qty: 12, watts: 20, hoursPerDay: 18, daytimeHours: 6 },
  { description: 'Air Conditioner', qty: 2, watts: 800, hoursPerDay: 16, daytimeHours: 6 },
  { description: 'Refrigerator', qty: 1, watts: 400, hoursPerDay: 24, daytimeHours: 6 },
];

export function offGridDefaultState(): OffGridFormState {
  return { governorate: '', input: { appliances: DEFAULT_APPLIANCES.map((a) => ({ ...a })), autonomyNights: 1 } };
}

export function offGridIsValid(state: OffGridFormState): boolean {
  return state.governorate.trim().length > 0 && state.input.appliances.length > 0 && state.input.appliances.every((a) => a.qty > 0 && a.watts > 0 && a.hoursPerDay > 0);
}

export function OffGridInputs({ state, onChange }: { state: OffGridFormState; onChange: (state: OffGridFormState) => void }) {
  const { language } = useLanguage();
  const c = copy[language];
  const { input } = state;

  function updateRow(i: number, patch: Partial<ApplianceRow>) {
    const appliances = input.appliances.map((a, idx) => (idx === i ? { ...a, ...patch } : a));
    onChange({ ...state, input: { ...input, appliances } });
  }
  function addRow() {
    onChange({ ...state, input: { ...input, appliances: [...input.appliances, { description: '', qty: 1, watts: 100, hoursPerDay: 4, daytimeHours: 4 }] } });
  }
  function removeRow(i: number) {
    onChange({ ...state, input: { ...input, appliances: input.appliances.filter((_, idx) => idx !== i) } });
  }

  return (
    <div>
      <h3 className={styles.subHeading}>{c.appliancesTitle}</h3>
      <p className="hint">{c.appliancesHint}</p>
      {input.appliances.map((row, i) => (
        <div key={i} className={styles.applianceRow}>
          <div className="field">
            <label htmlFor={`og_app_desc_${i}`}>{c.applianceDescription}</label>
            <input id={`og_app_desc_${i}`} type="text" value={row.description} onChange={(e) => updateRow(i, { description: e.target.value })} />
          </div>
          <NumberField id={`og_app_qty_${i}`} label={c.applianceQty} value={row.qty} step={1} min={0} onChange={(qty) => updateRow(i, { qty })} />
          <NumberField id={`og_app_watts_${i}`} label={c.applianceWatts} value={row.watts} step={10} min={0} onChange={(watts) => updateRow(i, { watts })} />
          <NumberField id={`og_app_hpd_${i}`} label={c.applianceHoursPerDay} value={row.hoursPerDay} step={1} min={0} onChange={(hoursPerDay) => updateRow(i, { hoursPerDay })} />
          <NumberField id={`og_app_dh_${i}`} label={c.applianceDaytimeHours} value={row.daytimeHours} step={1} min={0} onChange={(daytimeHours) => updateRow(i, { daytimeHours })} />
          {input.appliances.length > 1 && (
            <button type="button" className="btn ghost" onClick={() => removeRow(i)}>
              {c.removeAppliance}
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn ghost" onClick={addRow} style={{ marginBottom: 16 }}>
        {c.addAppliance}
      </button>

      <NumberField id="og_autonomy" label={c.autonomyNights} value={input.autonomyNights} step={1} min={1} onChange={(autonomyNights) => onChange({ ...state, input: { ...input, autonomyNights } })} hint={c.autonomyNightsHint} />
      <GovernorateSelect id="og_gov2" value={state.governorate} onChange={(governorate) => onChange({ ...state, governorate })} />
    </div>
  );
}
