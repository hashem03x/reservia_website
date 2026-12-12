import { env, isEstimatorApiConfigured } from '../config/env';
import type { EstimateApiResult, EstimateRequest, EstimateResult } from '../types/estimator';

/**
 * Calls the REAL Deal Engine calculation core (ERP_SYSTEM backend/server/services/commercial/
 * publicEstimatorService.js) - never a second, client-side pricing formula. Deliberately does NOT
 * follow leadService.ts's "mock on unconfigured" convention: a lead submit can silently no-op when
 * unconfigured (fire-and-forget), but an estimate IS the customer-visible number the whole page
 * exists to show - if the API isn't configured or the call fails, the caller must show a clear
 * "estimator unavailable" state, never a fabricated price.
 */
const TIMEOUT_MS = 20000;
const PUBLIC_ESTIMATE_PATH = '/commercial/public/estimate';

function resolveEndpoint(): string | undefined {
  if (env.estimatorApiUrl && env.estimatorApiUrl.trim().length > 0) return env.estimatorApiUrl;
  if (env.erpApiUrl && env.erpApiUrl.trim().length > 0) return `${env.erpApiUrl}${PUBLIC_ESTIMATE_PATH}`;
  return undefined;
}

export async function calculateEstimate(request: EstimateRequest): Promise<EstimateApiResult> {
  const endpoint = resolveEndpoint();
  if (!isEstimatorApiConfigured || !endpoint) {
    if (import.meta.env.DEV) {
      console.info('[estimatorService] Preview mode (VITE_ESTIMATOR_API_URL/VITE_ERP_API_URL not set): no estimate was calculated.');
    }
    return { status: 'unavailable' };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    const body = (await response.json().catch(() => null)) as { success?: boolean; message?: string; data?: EstimateResult } | null;
    if (!response.ok || !body?.data) {
      return { status: 'error', message: body?.message || `Server responded with status ${response.status}` };
    }
    return { status: 'ok', data: body.data };
  } catch (error) {
    return { status: 'error', message: error instanceof Error ? error.message : 'Network error while calculating the estimate' };
  } finally {
    window.clearTimeout(timer);
  }
}
