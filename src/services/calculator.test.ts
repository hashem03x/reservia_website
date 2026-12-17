import { describe, expect, it } from 'vitest';
import {
  bill,
  calcFarm,
  calcFarmFromDiesel,
  calcGridFromKwh,
  calcHome,
  calcIndustrialDiesel,
  calcIndustrialGrid,
  calcIndustrialOffGrid,
  kwhFromBill,
  roundedPrice,
  YIELD,
  DEFAULT_YIELD,
  referenceVilla,
  safeInput,
} from './calculator';
import { HOUSEHOLD_SLABS, RATES } from '../config/tariffs';

describe('household tariff (bill)', () => {
  it('applies the six tiers progressively at the brief rates', () => {
    expect(bill(50)).toBeCloseTo(50 * 0.68);
    expect(bill(100)).toBeCloseTo(50 * 0.68 + 50 * 0.87);
    expect(bill(200)).toBeCloseTo(34 + 43.5 + 100 * 1.06);
    expect(bill(350)).toBeCloseTo(183.5 + 150 * 1.74);
    expect(bill(650)).toBeCloseTo(444.5 + 300 * 2.18);
    expect(bill(1000)).toBeCloseTo(1098.5 + 350 * 2.35);
  });

  it('keeps the tier boundaries at 50 / 100 / 200 / 350 / 650 / 1,000 kWh', () => {
    const cumulative = HOUSEHOLD_SLABS.reduce<number[]>((acc, [w]) => [...acc, (acc.at(-1) ?? 0) + w], []);
    expect(cumulative).toEqual([50, 100, 200, 350, 650, 1000]);
    expect(HOUSEHOLD_SLABS.map(([, p]) => p)).toEqual([0.68, 0.87, 1.06, 1.74, 2.18, 2.35]);
  });

  it('bills the whole month at 2.89 EGP/kWh above 1,000 kWh', () => {
    expect(RATES.householdTop.value).toBe(2.89);
    expect(bill(1001)).toBeCloseTo(1001 * 2.89);
    expect(bill(1200)).toBeCloseTo(3468);
  });

  it('is monotonic (more kWh never costs less)', () => {
    let prev = 0;
    for (let k = 0; k <= 1500; k += 5) {
      const b = bill(k);
      expect(b).toBeGreaterThanOrEqual(prev);
      prev = b;
    }
  });

  it('treats zero, negative and invalid input as no consumption', () => {
    expect(bill(0)).toBe(0);
    expect(bill(-100)).toBe(0);
    expect(bill(Number.NaN)).toBe(0);
    expect(bill(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('inverts the bill back to kWh', () => {
    expect(kwhFromBill(bill(420))).toBeCloseTo(420, 3);
    expect(kwhFromBill(bill(1200))).toBeCloseTo(1200, 3);
    expect(kwhFromBill(0)).toBe(0);
    expect(kwhFromBill(-5)).toBe(0);
  });
});

describe('reference villa (client brief regression)', () => {
  const r = calcHome(1200, 120, false);

  it('sizes 6.0 kWp at EGP 183,600', () => {
    expect(r.ok).toBe(true);
    expect(r.kwp).toBe(6);
    expect(r.price).toBe(183600);
    expect(r.prod).toBe(6 * YIELD);
    expect(YIELD).toBe(DEFAULT_YIELD); // unit tests run on the empty CMS feed: the Pricing Config default, 1,951
  });

  it('saves about EGP 38,900 a year at 1,951 kWh/kWp (36,800 at the former 1,750)', () => {
    expect(r.save).toBeGreaterThan(38800);
    expect(r.save).toBeLessThan(39000);
    expect(r.home?.before).toBeCloseTo(3468);
    expect(Math.round(r.home!.after)).toBe(226);
    expect(r.save).toBeCloseTo(12 * (r.home!.before - r.home!.after), 6);
  });

  it('pays back in about 5.0 years, about 4.6 with tariffs up 5% a year (5.3 / 4.8 at the former 1,750)', () => {
    expect(r.payback0?.yrs).toBeCloseTo(5.0, 1);
    expect(r.payback5?.yrs).toBeCloseTo(4.55, 1);
    expect(r.payback5!.yrs!).toBeLessThan(r.payback0!.yrs!);
  });

  it('adds the battery price on top without changing the system size', () => {
    const withBat = calcHome(1200, 120, true);
    expect(withBat.kwp).toBe(6);
    expect(withBat.price).toBe(183600 + 120000);
    expect(withBat.payback0!.yrs!).toBeGreaterThan(r.payback0!.yrs!);
  });

  it('rounds the displayed price to the nearest EGP 1,000', () => {
    expect(roundedPrice(r.price)).toBe(184000);
    expect(roundedPrice(183499)).toBe(183000);
  });
});

describe('small homes (backs the tk6_d / a_small copy)', () => {
  const pb = (k: number) => calcHome(k, 120, false).payback0!.yrs!;
  it('takes 10 years or more under about 350 kWh a month', () => {
    for (const k of [200, 300, 350]) expect(pb(k)).toBeGreaterThanOrEqual(10);
  });
  it('takes about 8 to 9 years for most homes under 1,000 kWh a month', () => {
    for (const k of [400, 500, 600, 800, 1000]) {
      expect(pb(k)).toBeGreaterThanOrEqual(7.5);
      expect(pb(k)).toBeLessThan(9.5);
    }
  });
  it('is closer to 5 years above 1,000 kWh a month', () => {
    expect(pb(1200)).toBeLessThan(6);
  });
});

describe('farm (40 hp example on the agriculture page)', () => {
  const r = calcFarm(40, 8, 300, RATES.diesel.value);
  it('matches the published example', () => {
    expect(Math.round(r.litres! / 100) * 100).toBe(21500);
    expect(Math.round(r.save / 1000) * 1000).toBe(484000);
    expect(r.kwp).toBeCloseTo(41.8, 1);
    expect(roundedPrice(r.price)).toBe(828000);
    expect(r.payback0?.yrs).toBeCloseTo(1.7, 1);
  });
});

describe('industrial / service grid site', () => {
  it('converts the bill to kWh at the 2.55 EGP/kWh assumption', () => {
    const r = calcIndustrialGrid(150000, 30);
    expect(r.ok).toBe(true);
    expect(r.save).toBeCloseTo(150000 * 12 * 0.3);
    expect(r.kwp).toBeCloseTo((150000 / 2.55) * 12 * 0.3 / YIELD, 6);
  });

  it('diesel hybrid uses 0.3 litres per kWh', () => {
    const r = calcIndustrialDiesel(30000, 30, 20.5);
    expect(r.litres).toBeCloseTo(30000 * 12 * 0.3);
    expect(r.ok).toBe(true);
  });
});

describe('invalid input handling', () => {
  it.each([
    ['home zero', () => calcHome(0, 120, false)],
    ['home negative', () => calcHome(-1200, 120, false)],
    ['home NaN roof', () => calcHome(1200, Number.NaN, false)],
    ['farm zero hp', () => calcFarm(0, 8, 300, 20.5)],
    ['farm negative diesel', () => calcFarm(40, 8, 300, -1)],
    ['grid zero bill', () => calcIndustrialGrid(0, 30)],
    ['grid negative share', () => calcIndustrialGrid(150000, -10)],
    ['diesel zero litres', () => calcIndustrialDiesel(0, 30, 20.5)],
  ])('%s returns no estimate instead of nonsense', (_name, run) => {
    const r = run();
    expect(r.ok).toBe(false);
    expect(r.payback0).toBeNull();
    expect(Number.isNaN(r.price)).toBe(false);
  });

  it('safeInput clamps', () => {
    expect(safeInput(-1)).toBe(0);
    expect(safeInput(Number.NaN)).toBe(0);
    expect(safeInput(5)).toBe(5);
  });
});

describe('Industrial Facilities: on-grid / off-grid from a monthly cost in EGP', () => {
  it('off-grid converts fuel spend to litres at the entered diesel price (no new assumption)', () => {
    const fromCost = calcIndustrialOffGrid(615000, 30, 20.5);
    const fromLitres = calcIndustrialDiesel(615000 / 20.5, 30, 20.5);
    expect(fromCost).toEqual(fromLitres);
    expect(fromCost.save).toBeCloseTo(615000 * 12 * 0.3 * 1.1);
  });

  it('off-grid rejects a zero or negative diesel price or cost', () => {
    expect(calcIndustrialOffGrid(615000, 30, 0).ok).toBe(false);
    expect(calcIndustrialOffGrid(-1, 30, 20.5).ok).toBe(false);
  });
});

describe('Services Sector: grid model at the disclosed service tariff', () => {
  it('uses RATES.service and its own note, independent of the industrial tab', () => {
    const svc = calcIndustrialGrid(150000, 30, RATES.service.value, 'n_svc_grid');
    expect(svc.note).toBe('n_svc_grid');
    expect(svc.kwp).toBeCloseTo((150000 / RATES.service.value) * 12 * 0.3 / YIELD, 6);
    expect(calcIndustrialGrid(150000, 30).note).toBe('n_ind_grid');
    expect(calcIndustrialGrid(150000, 30, 0).ok).toBe(false);
  });
});

describe('Residential & Commercial: share to supply from solar', () => {
  it('without a share, keeps the recommended (best-payback) size -- reference villa unchanged', () => {
    const r = calcHome(1200, 120, false);
    expect(r.kwp).toBe(6);
    expect(r.note).toBe('n_home');
    expect(r.home!.recommendedSharePct).toBeCloseTo(81.3, 1); // 72.9 at the former 1,750
  });

  it('with a share, sizes to that share of yearly use and changes the results', () => {
    const half = calcHome(1200, 120, false, 50);
    expect(half.kwp).toBe(3.5); // 1,200 x 12 x 50% / 1,951 = 3.69 -> 3.5 kWp
    expect(half.note).toBe('n_home_share');
    expect(half.home!.sharePct).toBeCloseTo(47.4, 1);
    const full = calcHome(1200, 120, false, 100);
    expect(full.kwp).toBe(7); // 1,200 x 12 / 1,951 = 7.38 -> 7.0 kWp (8 at the former 1,750)
    expect(full.save).toBeGreaterThan(half.save);
    expect(full.price).toBeGreaterThan(half.price);
  });

  it('never exceeds the roof', () => {
    const r = calcHome(1200, 40, false, 100); // 40 m2 roof -> 5 kWp cap
    expect(r.kwp).toBe(5);
    expect(r.home!.cap).toBe(5);
  });
});

describe('Agricultural Farms: diesel entered as litres or EGP', () => {
  it('litres path: saving = litres x price x 1.1, panels from pump power', () => {
    const r = calcFarmFromDiesel(40, 1800, 20.5);
    expect(r.ok).toBe(true);
    expect(r.litres).toBe(21600);
    expect(r.save).toBeCloseTo(21600 * 20.5 * 1.1);
    expect(r.kwp).toBeCloseTo(41.8, 1);
    expect(r.note).toBe('n_farm_diesel');
  });

  it('EGP converts to litres at the entered price (same result as litres)', () => {
    expect(calcFarmFromDiesel(40, 36900 / 20.5, 20.5)).toEqual(calcFarmFromDiesel(40, 1800, 20.5));
  });

  it('rejects zero, negative and missing values', () => {
    expect(calcFarmFromDiesel(40, 0, 20.5).ok).toBe(false);
    expect(calcFarmFromDiesel(40, -10, 20.5).ok).toBe(false);
    expect(calcFarmFromDiesel(0, 1800, 20.5).ok).toBe(false);
    expect(calcFarmFromDiesel(40, 1800, 0).ok).toBe(false);
  });
});

describe('Grid sites: kWh input', () => {
  it('values kWh at the category tariff, matching the equivalent bill exactly', () => {
    expect(calcGridFromKwh(58800, 30, 2.55)).toEqual(calcIndustrialGrid(58800 * 2.55, 30, 2.55));
    expect(calcGridFromKwh(58800, 30, 2.55, 'n_svc_grid').note).toBe('n_svc_grid');
    expect(calcGridFromKwh(0, 30).ok).toBe(false);
  });
});

describe('one yield with the Portal (MD decision 17 Dec 2026)', () => {
  it('uses the Pricing Config quick-estimate yield from the CMS feed, else its default 1,951', () => {
    expect(DEFAULT_YIELD).toBe(1951);
  });
  it('the reference villa quoted by the Residential example and the villa landing page comes from the calculator', () => {
    const v = referenceVilla();
    expect(v).toMatchObject({ kwp: 6, prodKwh: 11700, saveEgp: 38900, billBeforeEgp: 3470, billAfterEgp: 230, priceEgp: 184000 });
    expect(v.payback0).toBeCloseTo(5.0, 1);
  });
});
