import { expect, test } from '@playwright/test';
import { open, watchErrors } from './helpers';

/**
 * "Estimate Your Solar Project" (/estimate-your-project). The real calculation always comes from
 * the ERP_SYSTEM backend's public estimator API - these tests mock that one network call (same
 * convention as every lead-form test in this suite mocking LEADS_URL), so the full wizard flow
 * (category -> inputs -> result -> quotation request) can be exercised deterministically, with a
 * fixture response shaped EXACTLY like backend/server/services/commercial/publicEstimatorService.js
 * #toPublicEstimate's real output (verified against a real database in
 * ERP_SYSTEM/backend/server/test/commercial/publicEstimator.test.js).
 */
const ESTIMATE_URL = 'https://estimator.e2e.invalid/api/estimate';
const LEADS_URL = 'https://leads.e2e.invalid/api/leads';

const ON_GRID_RESULT = {
  category: 'On-Grid C&I',
  systemCapacityKwp: 30.02,
  equipment: [
    { component: 'PV Modules', description: 'JA Solar JAM72S30 545W', qty: 55, unit: 'pcs' },
    { component: 'Solar Inverters', description: 'Huawei SUN2000-30KTL', qty: 1, unit: 'pcs' },
  ],
  estimatedPriceExclVatEgp: 850000,
  vatPct: 0.14,
  estimatedTotalPriceInclVatEgp: 969000,
  feasibility: {
    type: 'on-grid',
    annualConsumptionKwh: 60000,
    yearlyGenerationCoveragePct: 72.5,
    paybackYears: 4.2,
    paybackLabel: '4 Years 2 Months',
    tariffEgpPerKwh: 1.75,
    yieldKwhPerKwp: 1750,
  },
  dieselComparison: null,
};

async function mockEstimate(page: import('@playwright/test').Page, body: unknown, status = 200) {
  await page.route(ESTIMATE_URL, (route) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ success: status < 400, message: 'ok', data: status < 400 ? body : undefined }) }),
  );
}

async function mockLeadSent(page: import('@playwright/test').Page) {
  await page.route(LEADS_URL, (route) => route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ success: true, message: 'ok', data: { refCode: 'WEB-000001' } }) }));
}

test.describe('Estimate Your Project', () => {
  test('On-Grid: full flow from category selection to a calculated result and a submitted quotation request', async ({ page }) => {
    const errors = watchErrors(page);
    await mockEstimate(page, ON_GRID_RESULT);
    await mockLeadSent(page);
    await open(page, '/en/estimate-your-project');

    await page.getByRole('button', { name: /On-Grid Solar System/i }).click();
    await expect(page.getByText('Desired system capacity')).toBeVisible();

    await page.locator('#og_kwp').fill('30');
    await page.locator('#og_gov').selectOption('Cairo');
    await page.getByRole('button', { name: /Calculate my estimate/i }).click();

    // The real, calculated numbers from the mocked backend response - never a client-computed figure.
    await expect(page.getByText('Your Solar Project Estimate')).toBeVisible();
    await expect(page.getByText('EGP 969,000')).toBeVisible();
    await expect(page.getByText('30.02 kWp')).toBeVisible();
    await expect(page.getByText('JA Solar JAM72S30 545W')).toBeVisible();
    await expect(page.getByText('4 Years 2 Months')).toBeVisible();
    await expect(page.getByText(/initial estimate based on the information provided/i)).toBeVisible();
    // Internal financial/supplier DATA must never render - not the same as the word "supplier"
    // itself, which legitimately appears in the limitations copy ("...our approved supplier list").
    await expect(page.locator('body')).not.toContainText(/\bCOGS\b|gross profit|gross margin|supplier (code|name|price)/i);

    await page.getByRole('button', { name: /Request a Detailed Quotation/i }).click();
    await page.locator('#eq_name').fill('Mona E2E Hassan');
    await page.locator('#eq_phone').fill('01211892995');
    await page.getByRole('button', { name: /Send my request/i }).click();
    await expect(page.getByText('Thank you!')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('a failed calculation shows a clear error, never a fabricated price', async ({ page }) => {
    await page.route(ESTIMATE_URL, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Could not calculate an estimate right now. Please try again shortly.' }) }));
    await open(page, '/en/estimate-your-project');

    await page.getByRole('button', { name: /Hybrid Solar System/i }).click();
    await page.locator('#hy_daily').fill('100');
    await page.locator('#hy_peak').fill('15');
    await page.locator('#hy_critical').fill('9');
    await page.locator('#hy_area').fill('1000');
    await page.locator('#hy_genkva').fill('20');
    await page.locator('#hy_gov').selectOption('Cairo');
    await page.getByRole('button', { name: /Calculate my estimate/i }).click();

    await expect(page.getByText("Couldn't calculate an estimate")).toBeVisible();
    await expect(page.getByText('Your Solar Project Estimate')).toHaveCount(0);
  });

  test('Arabic: category step renders RTL with no horizontal overflow on a mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await open(page, '/ar/estimate-your-project');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByText('ما نوع النظام الشمسي الذي تبحث عنه؟')).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });

  test('Agriculture Pumping: no governorate field is required (region check is skipped server-side)', async ({ page }) => {
    await mockEstimate(page, {
      category: 'Agriculture Pumping',
      systemCapacityKwp: 12.5,
      equipment: [{ component: 'Submersible Water Pump', description: null, qty: 1, unit: 'pcs' }],
      estimatedPriceExclVatEgp: 420000,
      vatPct: 0.14,
      estimatedTotalPriceInclVatEgp: 478800,
      feasibility: null,
      dieselComparison: null,
    });
    await open(page, '/en/estimate-your-project');
    await page.getByRole('button', { name: /Solar Water Pumping/i }).click();
    await expect(page.getByText('Governorate', { exact: true })).toHaveCount(0);

    await page.locator('#pm_crop_area_0').fill('20');
    await page.locator('#pm_waterlevel').fill('60');
    await page.locator('#pm_welldepth').fill('60');
    await page.getByRole('button', { name: /Calculate my estimate/i }).click();
    await expect(page.getByText('EGP 478,800')).toBeVisible();
  });
});
