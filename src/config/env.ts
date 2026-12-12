/**
 * Single read point for all public, build-time configuration.
 *
 * Nothing here is a secret -- Vite inlines `VITE_*` variables into the
 * client bundle. Defaults below for business contact details (WhatsApp
 * number, emails, office phone, address) are the real values published
 * in the supplied reference template (Reservia.html) -- they are public
 * contact information already shown on the site (tel:/mailto: links),
 * not invented. Every value remains overridable via environment
 * variables; see .env.example.
 */

import { CONTACT_DEFAULTS } from './contactDefaults';
import { cmsFeed } from '../content/cmsFeed';

// Website CMS (content/cms.ts): contact details an administrator chose to publish, and tracking ids
// enabled under Integrations, replace the build-time values. One id per provider either way, so a
// tag is never loaded twice.
const cmsContact = cmsFeed.settings?.contact ?? null;
const cmsTracking = cmsFeed.integrations ?? { verification: {} };
const firstOf = (...values: Array<string | undefined | null>) => values.find((v) => typeof v === 'string' && v.trim().length > 0) ?? undefined;

const rawEnv = import.meta.env;

function readOr(value: string | undefined, fallback: string): string {
  return value && value.trim().length > 0 ? value : fallback;
}

export const env = {
  leadsApiUrl: rawEnv.VITE_LEADS_API_URL as string | undefined,
  // Reservia CRM - the real public lead-capture API base URL (e.g.
  // https://reserviabackend.vercel.app/api/v1), NOT the CRM's UI route
  // (reserviafrontend.vercel.app/crm). src/services/leadService.ts appends the actual intake
  // path to this. Separate from VITE_LEADS_API_URL on purpose: that one has always been "the
  // full URL to POST to" (potentially a future proxy in front of the CRM, per its own comment in
  // .env.example); this one is specifically the CRM's own base URL, as the integration brief
  // requires.
  crmUrl: (rawEnv.VITE_CRM_URL as string | undefined)?.replace(/\/$/, ''),
  // Amplitude Browser SDK 2.x (src/analytics/amplitude.ts) - a public, client-safe project API
  // key (never a secret - Amplitude's own browser keys are designed to be shipped in client code).
  amplitudeApiKey: rawEnv.VITE_AMPLITUDE_API_KEY as string | undefined,
  whatsappNumber: readOr(firstOf(cmsContact?.whatsappNumber?.replace(/[^\d]/g, ''), rawEnv.VITE_WHATSAPP_NUMBER as string | undefined), CONTACT_DEFAULTS.whatsappNumber),
  businessEmail: readOr(firstOf(cmsContact?.businessEmail, rawEnv.VITE_BUSINESS_EMAIL as string | undefined), CONTACT_DEFAULTS.businessEmail),
  salesEmail: readOr(rawEnv.VITE_SALES_EMAIL as string | undefined, CONTACT_DEFAULTS.salesEmail),
  mobilePhone: readOr(firstOf(cmsContact?.mobilePhone, rawEnv.VITE_MOBILE_PHONE as string | undefined), CONTACT_DEFAULTS.mobilePhone),
  // Additive second mobile number (client request, 23 Nov 2026) -- shown alongside mobilePhone
  // above wherever it's displayed, never in place of it. No CMS field for this yet (admin-editable
  // contact details are a separate, not-yet-requested change) -- env var override only, same
  // fallback shape as its sibling fields minus the CMS source.
  mobilePhone2: readOr(rawEnv.VITE_MOBILE_PHONE_2 as string | undefined, CONTACT_DEFAULTS.mobilePhone2),
  officePhone: readOr(firstOf(cmsContact?.officePhone, rawEnv.VITE_OFFICE_PHONE as string | undefined), CONTACT_DEFAULTS.officePhone),
  website: readOr(rawEnv.VITE_WEBSITE_HOST as string | undefined, CONTACT_DEFAULTS.website),
  siteUrl: (rawEnv.VITE_SITE_URL as string | undefined) ?? '',
  ga4MeasurementId: firstOf(cmsTracking.ga4, rawEnv.VITE_GA4_MEASUREMENT_ID as string | undefined),
  gtmContainerId: firstOf(cmsTracking.gtm, rawEnv.VITE_GTM_CONTAINER_ID as string | undefined),
  metaPixelId: firstOf(cmsTracking.metaPixel, rawEnv.VITE_META_PIXEL_ID as string | undefined),
  googleAdsConversionId: firstOf(cmsTracking.googleAds, rawEnv.VITE_GOOGLE_ADS_CONVERSION_ID as string | undefined),
  // The Central Portal API base for the draft-preview page (src/pages/CmsPreview.tsx).
  cmsApiUrl: firstOf(rawEnv.VITE_CMS_API_URL as string | undefined, rawEnv.VITE_CRM_URL as string | undefined)?.replace(/\/+$/, ''),
  // The ERP_SYSTEM backend's base URL (e.g. https://reserviabackend.vercel.app/api/v1) for the
  // "Estimate Your Solar Project" public calculator (src/services/estimatorService.ts) - a
  // DIFFERENT backend from the CRM above (VITE_CRM_URL points at the CRM; this points at the Deal
  // Engine's own API). VITE_ESTIMATOR_API_URL is a full-URL override (same convention as
  // VITE_LEADS_API_URL), otherwise VITE_ERP_API_URL + the known public path is used.
  estimatorApiUrl: rawEnv.VITE_ESTIMATOR_API_URL as string | undefined,
  erpApiUrl: (rawEnv.VITE_ERP_API_URL as string | undefined)?.replace(/\/+$/, ''),
};

function readFlag(value: string | undefined): boolean {
  return value === 'true' || value === '1';
}

/**
 * Client-decision switches (docs/CLIENT_DECISIONS.md). Both default to
 * off until Reservia confirms:
 *  - decision 8: whether displayed emails become clickable mailto: links;
 *  - decision 9: whether the legal name / phones / emails are published in
 *    Organization structured data.
 */
export const flags = {
  mailtoLinks: readFlag(rawEnv.VITE_ENABLE_MAILTO_LINKS as string | undefined),
  publishOrgContacts: readFlag(rawEnv.VITE_PUBLISH_ORG_CONTACTS as string | undefined),
};

/** E.164 without '+': country code + subscriber number, 8-15 digits in total. */
export function normalizeWhatsappNumber(value: string): string | null {
  const digits = value.replace(/[^\d]/g, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** Validated wa.me destination, or null when the configured number is malformed (WhatsApp links are then hidden). */
export const whatsappDestination = normalizeWhatsappNumber(env.whatsappNumber);
export const isWhatsappConfigured = whatsappDestination !== null;

/**
 * True on Vercel preview deployments (VERCEL_ENV=preview, injected at build
 * time by vite.config.ts). Preview builds are noindex and their robots.txt
 * disallows crawling, so they can never compete with production.
 */
export const isPreviewDeployment = rawEnv.VITE_DEPLOY_ENV === 'preview';

export const isLeadsApiConfigured = Boolean(env.leadsApiUrl && env.leadsApiUrl.trim().length > 0);
export const isCrmConfigured = Boolean(env.crmUrl && env.crmUrl.trim().length > 0);
export const isEstimatorApiConfigured = Boolean((env.estimatorApiUrl && env.estimatorApiUrl.trim().length > 0) || (env.erpApiUrl && env.erpApiUrl.trim().length > 0));
export const isAmplitudeConfigured = Boolean(env.amplitudeApiKey && env.amplitudeApiKey.trim().length > 0);
export const isGa4Configured = Boolean(env.ga4MeasurementId);
export const isGtmConfigured = Boolean(env.gtmContainerId);
export const isMetaPixelConfigured = Boolean(env.metaPixelId);
