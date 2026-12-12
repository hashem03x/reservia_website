import { useLanguage } from '../../i18n/LanguageContext';
import { copy } from '../../content/estimateYourProject';
import { ChoiceGroup, NumberField } from '../calculator/EnergyInputs';
import { GovernorateSelect } from './GovernorateSelect';
import type { OnGridCustomerInput } from '../../types/estimator';

export interface OnGridFormState {
  governorate: string;
  input: OnGridCustomerInput;
}

export function onGridDefaultState(): OnGridFormState {
  return { governorate: '', input: { targetKwp: 0, structureType: 'Rooftop', annualConsumptionKwh: undefined } };
}

export function onGridIsValid(state: OnGridFormState): boolean {
  return state.governorate.trim().length > 0 && state.input.targetKwp > 0;
}

export function OnGridInputs({ state, onChange }: { state: OnGridFormState; onChange: (state: OnGridFormState) => void }) {
  const { language } = useLanguage();
  const c = copy[language];
  const { input } = state;

  return (
    <div>
      <NumberField id="og_kwp" label={c.onGridTargetKwp} value={input.targetKwp} step={1} min={0.1} onChange={(targetKwp) => onChange({ ...state, input: { ...input, targetKwp } })} hint={c.onGridTargetKwpHint} />
      <ChoiceGroup
        name="og_structure"
        legend={c.onGridStructureType}
        value={input.structureType}
        options={[
          { value: 'Rooftop', label: c.onGridStructureRooftop },
          { value: 'Ground Mounted', label: c.onGridStructureGround },
          { value: 'Hangar Roof', label: c.onGridStructureHangar },
        ]}
        onChange={(structureType) => onChange({ ...state, input: { ...input, structureType } })}
      />
      <NumberField
        id="og_consumption"
        label={c.onGridConsumption}
        value={input.annualConsumptionKwh ?? 0}
        step={500}
        onChange={(annualConsumptionKwh) => onChange({ ...state, input: { ...input, annualConsumptionKwh: annualConsumptionKwh || undefined } })}
        hint={c.onGridConsumptionHint}
      />
      <GovernorateSelect id="og_gov" value={state.governorate} onChange={(governorate) => onChange({ ...state, governorate })} />
    </div>
  );
}
