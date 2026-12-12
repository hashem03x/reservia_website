import { useLanguage } from '../../i18n/LanguageContext';
import { copy } from '../../content/estimateYourProject';
import { ChoiceGroup, NumberField } from '../calculator/EnergyInputs';
import { GovernorateSelect } from './GovernorateSelect';
import type { HybridCustomerInput } from '../../types/estimator';

export interface HybridFormState {
  governorate: string;
  input: HybridCustomerInput;
}

export function hybridDefaultState(): HybridFormState {
  return {
    governorate: '',
    input: { dailyEnergyKwh: 0, peakLoadKw: 0, dataSource: 'Bills', criticalLoadKw: 0, nightSharePct: 30, siteType: 'Commercial site', dieselPriceEgpPerLitre: 20, generatorLitresPerKwh: 0.3, generatorSizeKva: 0, availableAreaM2: 0 },
  };
}

export function hybridIsValid(state: HybridFormState): boolean {
  const i = state.input;
  return state.governorate.trim().length > 0 && i.dailyEnergyKwh > 0 && i.peakLoadKw > 0 && i.criticalLoadKw > 0 && i.availableAreaM2 > 0 && i.generatorSizeKva > 0;
}

export function HybridInputs({ state, onChange }: { state: HybridFormState; onChange: (state: HybridFormState) => void }) {
  const { language } = useLanguage();
  const c = copy[language];
  const { input } = state;
  const set = (patch: Partial<HybridCustomerInput>) => onChange({ ...state, input: { ...input, ...patch } });

  return (
    <div>
      <NumberField id="hy_daily" label={c.dailyEnergyKwh} value={input.dailyEnergyKwh} step={5} onChange={(dailyEnergyKwh) => set({ dailyEnergyKwh })} />
      <NumberField id="hy_peak" label={c.peakLoadKw} value={input.peakLoadKw} step={1} onChange={(peakLoadKw) => set({ peakLoadKw })} />
      <NumberField id="hy_critical" label={c.criticalLoadKw} value={input.criticalLoadKw} step={0.5} onChange={(criticalLoadKw) => set({ criticalLoadKw })} hint={c.criticalLoadHint} />
      <NumberField id="hy_night" label={c.nightSharePct} value={input.nightSharePct} step={5} min={0} onChange={(nightSharePct) => set({ nightSharePct })} />
      <NumberField id="hy_area" label={c.availableAreaM2} value={input.availableAreaM2} step={10} onChange={(availableAreaM2) => set({ availableAreaM2 })} />
      <ChoiceGroup
        name="hy_datasource"
        legend={c.dataSourceLabel}
        value={input.dataSource}
        options={[
          { value: 'Bills', label: c.dataSourceBills },
          { value: 'Diesel records', label: c.dataSourceDiesel },
          { value: 'Load log', label: c.dataSourceLoadLog },
        ]}
        onChange={(dataSource) => set({ dataSource })}
      />
      <ChoiceGroup
        name="hy_sitetype"
        legend={c.siteTypeLabel}
        value={input.siteType}
        options={[
          { value: 'Commercial site', label: c.siteTypeCommercial },
          { value: 'Remote camp', label: c.siteTypeRemote },
        ]}
        onChange={(siteType) => set({ siteType })}
      />
      <NumberField id="hy_dieselprice" label={c.dieselPriceEgpPerLitre} value={input.dieselPriceEgpPerLitre} step={0.5} onChange={(dieselPriceEgpPerLitre) => set({ dieselPriceEgpPerLitre })} />
      <NumberField id="hy_dieselrate" label={c.generatorLitresPerKwh} value={input.generatorLitresPerKwh} step={0.05} onChange={(generatorLitresPerKwh) => set({ generatorLitresPerKwh })} />
      <NumberField id="hy_genkva" label={c.generatorSizeKva} value={input.generatorSizeKva} step={5} onChange={(generatorSizeKva) => set({ generatorSizeKva })} />
      <GovernorateSelect id="hy_gov" value={state.governorate} onChange={(governorate) => onChange({ ...state, governorate })} />
    </div>
  );
}
