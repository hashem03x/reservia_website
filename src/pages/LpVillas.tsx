import { LandingPage, type LandingPageSpec } from './LandingPage';
import { CAMPAIGN_PAGES } from '../config/navigation';
import { referenceVilla } from '../services/calculator';

const spec: LandingPageSpec = {
  ...CAMPAIGN_PAGES[0],
  pageId: 'lp-villas',
  idPrefix: 'v',
  titleKey: 'lpv_t',
  leadKey: 'lpv_lead',
  statKey: 'lpv_stat',
  // The reference villa's yearly saving, from the calculator (follows the Pricing Config yield).
  statValue: referenceVilla().saveEgp,
  statLabelKey: 'lpv_statl',
  benefitKeys: ['lpv_b1', 'lpv_b2', 'lpv_b3'],
  extraLabelKey: 'lpv_x',
  extraKind: 'billEgp',
};

export default function LpVillas() {
  return <LandingPage spec={spec} />;
}
