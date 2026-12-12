import { useLanguage } from '../../i18n/LanguageContext';
import { copy, IRRIGATION_METHODS, TREE_TYPES } from '../../content/estimateYourProject';
import { NumberField } from '../calculator/EnergyInputs';
import type { FieldCropRow, PumpingCustomerInput, TreeRow } from '../../types/estimator';
import styles from './Estimator.module.css';

export interface PumpingFormState {
  input: PumpingCustomerInput;
}

export function pumpingDefaultState(): PumpingFormState {
  return { input: { fieldCropRows: [{ areaFeddan: 0, irrigationCode: 1, intervalDays: 2, sunHours: 5 }], treeRows: [], waterLevelM: 0, wellDepthM: 0 } };
}

export function pumpingIsValid(state: PumpingFormState): boolean {
  const i = state.input;
  const hasArea = i.fieldCropRows.some((r) => r.areaFeddan > 0) || i.treeRows.some((r) => r.areaFeddan > 0);
  return hasArea && i.waterLevelM > 0 && i.wellDepthM > 0;
}

export function PumpingInputs({ state, onChange }: { state: PumpingFormState; onChange: (state: PumpingFormState) => void }) {
  const { language } = useLanguage();
  const c = copy[language];
  const { input } = state;

  function updateCropRow(i: number, patch: Partial<FieldCropRow>) {
    onChange({ input: { ...input, fieldCropRows: input.fieldCropRows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) } });
  }
  function updateTreeRow(i: number, patch: Partial<TreeRow>) {
    onChange({ input: { ...input, treeRows: input.treeRows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) } });
  }

  return (
    <div>
      <h3 className={styles.subHeading}>{c.fieldCropRowsTitle}</h3>
      {input.fieldCropRows.map((row, i) => (
        <div key={i} className={styles.applianceRow}>
          <NumberField id={`pm_crop_area_${i}`} label={c.areaFeddan} value={row.areaFeddan} step={1} onChange={(areaFeddan) => updateCropRow(i, { areaFeddan })} />
          <div className="field">
            <label htmlFor={`pm_crop_method_${i}`}>{c.irrigationMethod}</label>
            <select id={`pm_crop_method_${i}`} value={row.irrigationCode} onChange={(e) => updateCropRow(i, { irrigationCode: Number(e.target.value) })}>
              {IRRIGATION_METHODS.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.label[language]}
                </option>
              ))}
            </select>
          </div>
          <NumberField id={`pm_crop_interval_${i}`} label={c.intervalDays} value={row.intervalDays} step={1} min={1} onChange={(intervalDays) => updateCropRow(i, { intervalDays })} />
          <NumberField id={`pm_crop_sun_${i}`} label={c.sunHours} value={row.sunHours} step={0.5} min={1} onChange={(sunHours) => updateCropRow(i, { sunHours })} />
          {input.fieldCropRows.length > 1 && (
            <button type="button" className="btn ghost" onClick={() => onChange({ input: { ...input, fieldCropRows: input.fieldCropRows.filter((_, idx) => idx !== i) } })}>
              {c.removeRow}
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn ghost" onClick={() => onChange({ input: { ...input, fieldCropRows: [...input.fieldCropRows, { areaFeddan: 0, irrigationCode: 1, intervalDays: 2, sunHours: 5 }] } })} style={{ marginBottom: 20 }}>
        {c.addRow}
      </button>

      <h3 className={styles.subHeading}>{c.treeRowsTitle}</h3>
      {input.treeRows.map((row, i) => (
        <div key={i} className={styles.applianceRow}>
          <NumberField id={`pm_tree_area_${i}`} label={c.areaFeddan} value={row.areaFeddan} step={1} onChange={(areaFeddan) => updateTreeRow(i, { areaFeddan })} />
          <div className="field">
            <label htmlFor={`pm_tree_type_${i}`}>{c.treeType}</label>
            <select id={`pm_tree_type_${i}`} value={row.treeCode} onChange={(e) => updateTreeRow(i, { treeCode: Number(e.target.value) })}>
              {TREE_TYPES.map((tt) => (
                <option key={tt.code} value={tt.code}>
                  {tt.label[language]}
                </option>
              ))}
            </select>
          </div>
          <NumberField id={`pm_tree_interval_${i}`} label={c.intervalDays} value={row.intervalDays} step={1} min={1} onChange={(intervalDays) => updateTreeRow(i, { intervalDays })} />
          <button type="button" className="btn ghost" onClick={() => onChange({ input: { ...input, treeRows: input.treeRows.filter((_, idx) => idx !== i) } })}>
            {c.removeRow}
          </button>
        </div>
      ))}
      <button type="button" className="btn ghost" onClick={() => onChange({ input: { ...input, treeRows: [...input.treeRows, { areaFeddan: 0, treeCode: 1, intervalDays: 2 }] } })} style={{ marginBottom: 20 }}>
        {c.addRow}
      </button>

      <NumberField id="pm_waterlevel" label={c.waterLevelM} value={input.waterLevelM} step={1} onChange={(waterLevelM) => onChange({ input: { ...input, waterLevelM } })} />
      <NumberField id="pm_welldepth" label={c.wellDepthM} value={input.wellDepthM} step={1} onChange={(wellDepthM) => onChange({ input: { ...input, wellDepthM } })} />
    </div>
  );
}
