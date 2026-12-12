/**
 * Types mirroring the ERP_SYSTEM backend's public estimator contract exactly
 * (backend/server/services/commercial/publicEstimatorService.js#toPublicEstimate and
 * backend/server/utils/commercial/publicEstimatorInput.js). Keep in sync with that file, not the
 * other way around - the backend is the source of truth for what a category needs and what the
 * response contains.
 */

export type EstimatorCategory = 'On-Grid C&I' | 'Off-Grid' | 'Hybrid' | 'Agriculture Pumping';

export interface ApplianceRow {
  description: string;
  qty: number;
  watts: number;
  hoursPerDay: number;
  daytimeHours: number;
}

export interface FieldCropRow {
  areaFeddan: number;
  irrigationCode: number;
  intervalDays: number;
  sunHours: number;
}

export interface TreeRow {
  areaFeddan: number;
  treeCode: number;
  intervalDays: number;
}

/** The customer-facing input per category - a small subset of the real Engineering Input schema; see publicEstimatorInput.js for what each field maps to and which defaults fill the rest. */
export interface OnGridCustomerInput {
  targetKwp: number;
  structureType: 'Rooftop' | 'Ground Mounted' | 'Hangar Roof';
  annualConsumptionKwh?: number;
}

export interface OffGridCustomerInput {
  appliances: ApplianceRow[];
  autonomyNights: number;
}

export interface HybridCustomerInput {
  dailyEnergyKwh: number;
  peakLoadKw: number;
  dataSource: 'Bills' | 'Diesel records' | 'Load log';
  criticalLoadKw: number;
  nightSharePct: number;
  siteType: 'Commercial site' | 'Remote camp';
  dieselPriceEgpPerLitre: number;
  generatorLitresPerKwh: number;
  generatorSizeKva: number;
  availableAreaM2: number;
}

export interface PumpingCustomerInput {
  fieldCropRows: FieldCropRow[];
  treeRows: TreeRow[];
  waterLevelM: number;
  wellDepthM: number;
}

export type EstimatorCustomerInput = OnGridCustomerInput | OffGridCustomerInput | HybridCustomerInput | PumpingCustomerInput;

export interface EstimateRequest {
  category: EstimatorCategory;
  /** Required for every category except Agriculture Pumping (resolves to a Rates matrix region server-side). */
  governorate?: string;
  customerInput: EstimatorCustomerInput;
}

export interface EquipmentLine {
  component: string;
  description: string | null;
  qty: number;
  unit: string | null;
}

export interface OnGridFeasibility {
  type: 'on-grid';
  annualConsumptionKwh: number | null;
  yearlyGenerationCoveragePct: number | null;
  paybackYears: number | null;
  paybackLabel: string | null;
  tariffEgpPerKwh: number | null;
  yieldKwhPerKwp: number | null;
}

export interface HybridFeasibility {
  type: 'hybrid';
  status: string | null;
  paybackYears: number | null;
  annualSavingsEgp: number | null;
}

export interface DieselComparison {
  paybackYears: number | null;
  paybackLabel: string | null;
  twentyFiveYearNetSavingsEgp: number | null;
}

export interface EstimateResult {
  category: EstimatorCategory;
  systemCapacityKwp: number | null;
  equipment: EquipmentLine[];
  estimatedPriceExclVatEgp: number | null;
  vatPct: number | null;
  estimatedTotalPriceInclVatEgp: number | null;
  feasibility: OnGridFeasibility | HybridFeasibility | null;
  dieselComparison: DieselComparison | null;
}

export type EstimateApiResult = { status: 'ok'; data: EstimateResult } | { status: 'unavailable' } | { status: 'error'; message: string };
