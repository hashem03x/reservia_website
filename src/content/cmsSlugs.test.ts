import { describe, expect, it } from 'vitest';
import { langPath, validateCmsFeed, validatePreviewPage, type CmsFeed } from './cms';
import { agnosticPath, findRoute, localizePath, pageUrls, resolveLocalPath, ROUTES, routePathIn, sitemapXml, splitPath } from './seoHead';
import { breadcrumbTrail } from './breadcrumbs';
import { linkTo, siteNav } from '../cms/nav';
import en from '../i18n/translations/en';

// Separate Arabic and English page slugs (Website CMS, 1 Dec 2026): a CMS page's Arabic version
// may have its own address. Pages without one behave exactly as before.

const SITE = 'https://www.example.com';
const ROUTE_PATHS = ROUTES.map((r) => r.path);
const AR = 'حلول-الطاقة-الشمسية';
const AR_ENC = encodeURIComponent(AR);

const seo = (lang: 'ar' | 'en', title: string) => ({
  locale: lang, url: '', title, titleSource: 'custom', description: 'Solar systems for homes.', descriptionSource: 'custom', canonical: '',
  robots: 'index,follow', indexable: true, openGraph: { title: '', description: '', image: null }, twitter: { card: 'summary', cardSource: 'auto' }, breadcrumbs: [{ name: 'Home', url: SITE }], warnings: [],
});
const page = (path: string, over: Record<string, unknown> = {}) => ({
  slug: path.slice(1).replace(/\//g, '-'), path, pageType: 'managed', isHomePage: false, parentSlug: null, titleEn: 'Solar', titleAr: 'شمسي', layout: 'default', locales: ['ar', 'en'],
  seo: { en: seo('en', 'Solar | Reservia'), ar: seo('ar', 'حلول | ريزيرفيا') },
  sections: [{ type: 'hero', sortOrder: 0, content: { headingEn: 'Solar', headingAr: 'شمسي' } }],
  ...over,
});
function feed(pages: unknown[]): { feed: CmsFeed; warnings: string[] } {
  return validateCmsFeed({ success: true, data: { schemaVersion: 1, generatedAt: '2026-12-01T08:00:00Z', pages, navigation: { header: [{ type: 'link', labelEn: 'Solar', labelAr: 'شمسي', href: '/solar-solutions', target: '_self' }], footer: [] } } }, ROUTE_PATHS);
}

describe('separate Arabic and English slugs', () => {
  it('a CMS page with an Arabic slug has its own Arabic address; English is unchanged', () => {
    const { feed: f } = feed([page('/solar-solutions', { pathAr: `/${AR}`, slugAr: AR, slugEn: 'solar-solutions' })]);
    const p = f.pages[0];
    expect(langPath(p, 'en')).toBe('/solar-solutions');
    expect(langPath(p, 'ar')).toBe(`/${AR}`);
    const route = findRoute('/solar-solutions', f)!;
    expect(routePathIn(route, 'en')).toBe('/solar-solutions');
    expect(routePathIn(route, 'ar')).toBe(`/${AR}`);
  });

  it('canonical and hreflang point at each language version (Arabic percent-encoded)', () => {
    const { feed: f } = feed([page('/solar-solutions', { pathAr: `/${AR}` })]);
    const route = findRoute('/solar-solutions', f)!;
    const ar = `${SITE}/ar/${AR_ENC}`;
    const en = `${SITE}/en/solar-solutions`;
    expect(pageUrls(SITE, 'ar', route, f)).toEqual({ canonical: ar, alternates: [{ hreflang: 'ar', href: ar }, { hreflang: 'en', href: en }, { hreflang: 'x-default', href: ar }] });
    expect(pageUrls(SITE, 'en', route, f)?.canonical).toBe(en);
    const xml = sitemapXml(SITE, f)!;
    expect(xml).toContain(`<loc>${ar}</loc>`);
    expect(xml).toContain(`<loc>${en}</loc>`);
    expect(xml).not.toContain(`${SITE}/ar/solar-solutions<`);
  });

  it('URL -> page: the Arabic URL resolves; the old Arabic URL with the English slug redirects; encoded paths are decoded', () => {
    const { feed: f } = feed([page('/solar-solutions', { pathAr: `/${AR}` })]);
    expect(resolveLocalPath(`/${AR}`, 'ar', f).route?.path).toBe('/solar-solutions');
    expect(resolveLocalPath('/solar-solutions', 'ar', f)).toMatchObject({ redirectTo: `/ar/${AR}` });
    expect(resolveLocalPath('/solar-solutions', 'en', f).redirectTo).toBeUndefined();
    expect(resolveLocalPath(`/${AR}`, 'en', f).route).toBeUndefined();
    expect(splitPath(`/ar/${AR_ENC}`)).toEqual({ lang: 'ar', path: `/${AR}` });
  });

  it('language switch target: the same page in the other language', () => {
    const { feed: f } = feed([page('/solar-solutions', { pathAr: `/${AR}` })]);
    // From /ar/<arabic>: the agnostic path, then its English address; and back.
    const agnostic = agnosticPath(`/${AR}`, 'ar', f);
    expect(agnostic).toBe('/solar-solutions');
    expect(localizePath(agnostic, 'en', f)).toBe('/solar-solutions');
    expect(localizePath(agnosticPath('/solar-solutions', 'en', f), 'ar', f)).toBe(`/${AR}`);
  });

  it('menus and CMS links use the Arabic address in Arabic', () => {
    const { feed: f } = feed([page('/solar-solutions', { pathAr: `/${AR}` })]);
    expect(linkTo('/solar-solutions', 'ar', f).to).toBe(`/ar/${AR}`);
    expect(linkTo('/solar-solutions?x=1#top', 'ar', f).to).toBe(`/ar/${AR}?x=1#top`);
    expect(linkTo('/solar-solutions', 'en', f).to).toBe('/en/solar-solutions');
    expect(linkTo('/', 'ar', f).to).toBe('/ar');
    // No feed given: unchanged behaviour.
    expect(linkTo('/about', 'ar').to).toBe('/ar/about');
    const nav = siteNav(f, 'ar', en);
    expect(nav[0]).toMatchObject({ type: 'link', to: `/ar/${AR}` });
  });

  it('breadcrumbs carry each step in the trail language', () => {
    const { feed: f } = feed([page('/services', { pathAr: '/خدمات' }), page('/services/solar', { pathAr: '/services/شمسي', parentSlug: 'services' })]);
    const ar = breadcrumbTrail('/services/solar', en, { lang: 'ar', feed: f });
    expect(ar.map((c) => c.localPath)).toEqual(['', '/خدمات', '/services/شمسي']);
    const enTrail = breadcrumbTrail('/services/solar', en, { lang: 'en', feed: f });
    expect(enTrail.map((c) => c.localPath)).toEqual(['', '/services', '/services/solar']);
  });

  it('pages without an Arabic slug are unchanged', () => {
    const { feed: f } = feed([page('/solar-farms')]);
    const route = findRoute('/solar-farms', f)!;
    expect(route.pathAr).toBeUndefined();
    expect(pageUrls(SITE, 'ar', route, f)?.canonical).toBe(`${SITE}/ar/solar-farms`);
    expect(resolveLocalPath('/solar-farms', 'ar', f)).toEqual({ route });
  });

  it('unusable or conflicting Arabic addresses are ignored with a warning (Arabic keeps the English address)', () => {
    const { feed: f, warnings } = feed([
      page('/about', { pathAr: '/عن' }), // built-in route: keeps its address
      page('/a', { pathAr: '/x/../y' }), // unusable
      page('/b', { pathAr: '/residential' }), // a built-in page's address
      page('/c', { pathAr: '/مشترك' }),
      page('/d', { pathAr: '/مشترك' }), // same Arabic address as /c
      page('/e', { pathAr: '/f' }), // /f is page f's Arabic address (no slug of its own)
      page('/f'),
    ]);
    const ar = (p: string) => f.pages.find((x) => x.path === p)?.pathAr;
    expect(ar('/about')).toBeUndefined();
    expect(ar('/a')).toBeUndefined();
    expect(ar('/b')).toBeUndefined();
    expect(ar('/c')).toBe('/مشترك');
    expect(ar('/d')).toBeUndefined();
    expect(ar('/e')).toBeUndefined();
    expect(warnings.filter((w) => /Arabic/.test(w)).length).toBe(5);
  });

  it('the draft preview keeps the Arabic address', () => {
    const { page: p } = validatePreviewPage({ data: { preview: true, page: page('/solar-solutions', { pathAr: `/${AR}` }), navigation: {} } });
    expect(p.pathAr).toBe(`/${AR}`);
  });
});
