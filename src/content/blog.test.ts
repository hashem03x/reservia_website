import { describe, expect, it } from 'vitest';
import { blogPostFor, blogPostLangSlug, publishedBlogPosts, resolveBlogPostSlug, validateCmsFeed, type CmsFeed } from './cms';
import { ROUTES, allRoutes, blogRoutes, blogPostingJsonLd, encodePath, findRoute, localizePath, pageUrls, sitemapXml } from './seoHead';

const SITE = 'https://www.example.com';
const ROUTE_PATHS = ROUTES.map((r) => r.path);

/** One blog post's resolved SEO in a language, as the CMS backend resolves it (blogSeoResolver.js). */
function blogSeo(lang: 'ar' | 'en', slug: string, over: Record<string, unknown> = {}) {
  const url = `${SITE}/${lang}/blog/${slug}`;
  return {
    locale: lang,
    url,
    title: `Title ${lang}`,
    titleSource: 'content',
    description: `Description ${lang}`,
    descriptionSource: 'content',
    canonical: url,
    robots: 'index,follow',
    indexable: true,
    datePublished: '2026-11-10T10:00:00Z',
    openGraph: { type: 'article', title: '', description: '', image: null, url, locale: 'en_US', siteName: '' },
    twitter: { card: 'summary', cardSource: 'auto', title: '', description: '', image: null, site: null },
    warnings: [],
    ...over,
  };
}

const blogPost = (slug: string, seoByLang: Record<string, unknown>, over: Record<string, unknown> = {}) => ({
  slug,
  titleEn: `${slug} en`,
  titleAr: `${slug} ar`,
  excerptEn: 'excerpt',
  excerptAr: 'ملخص',
  bodyEn: '<p>body</p>',
  bodyAr: '<p>محتوى</p>',
  category: 'Solar',
  tags: ['egypt', 'solar'],
  author: { nameEn: 'Jane', nameAr: 'جين', avatarUrl: null },
  featuredImage: null,
  showRecentSidebar: true,
  locales: ['ar', 'en'],
  publishedAt: '2026-11-10T10:00:00Z',
  seo: seoByLang,
  ...over,
});

function feedOf(blogPosts: unknown[]): CmsFeed {
  return validateCmsFeed({ success: true, data: { schemaVersion: 1, generatedAt: '2026-11-10T10:00:00Z', pages: [], blogPosts } }, ROUTE_PATHS).feed;
}

describe('Blog Management - feed validation', () => {
  it('drops a blog post entry with no slug, and reports it', () => {
    const { feed, warnings } = validateCmsFeed({ data: { schemaVersion: 1, pages: [], blogPosts: [{ titleEn: 'No slug' }] } }, ROUTE_PATHS);
    expect(feed.blogPosts).toHaveLength(0);
    expect(warnings.some((w) => w.includes('malformed blog post'))).toBe(true);
  });

  it('drops a blog post with no language, and reports it', () => {
    const { feed, warnings } = validateCmsFeed({ data: { schemaVersion: 1, pages: [], blogPosts: [{ slug: 'no-lang', locales: [] }] } }, ROUTE_PATHS);
    expect(feed.blogPosts).toHaveLength(0);
    expect(warnings.some((w) => w.includes('no language'))).toBe(true);
  });

  it('keeps only the first of two blog posts sharing a slug, and reports it', () => {
    const { feed, warnings } = validateCmsFeed(
      { data: { schemaVersion: 1, pages: [], blogPosts: [blogPost('dup', { en: blogSeo('en', 'dup') }, { titleEn: 'First' }), blogPost('dup', { en: blogSeo('en', 'dup') }, { titleEn: 'Second' })] } },
      ROUTE_PATHS,
    );
    expect(feed.blogPosts).toHaveLength(1);
    expect(feed.blogPosts[0].titleEn).toBe('First');
    expect(warnings.some((w) => w.includes('dup'))).toBe(true);
  });

  it('caps an oversized body and strips a non-https featured image, never trusting the feed blindly', () => {
    const feed = feedOf([
      blogPost('big', { en: blogSeo('en', 'big') }, { bodyEn: '<p>x</p>'.repeat(50000), featuredImage: { url: 'http://insecure.example.com/x.jpg' } }),
    ]);
    expect(feed.blogPosts[0].bodyEn.length).toBeLessThanOrEqual(200000);
    expect(feed.blogPosts[0].featuredImage).toBeNull();
  });

  it('caps tags at 10 and each tag at 40 characters', () => {
    const feed = feedOf([blogPost('tags', { en: blogSeo('en', 'tags') }, { tags: Array.from({ length: 20 }, (_, i) => `tag-${i}`.repeat(10)) })]);
    expect(feed.blogPosts[0].tags.length).toBeLessThanOrEqual(10);
    for (const t of feed.blogPosts[0].tags) expect(t.length).toBeLessThanOrEqual(40);
  });
});

describe('Blog Management - bilingual (Arabic/English) slugs', () => {
  const AR = 'نصائح-الطاقة-الشمسية';

  it('a valid Arabic slug is kept, and derives the post\'s address in each language', () => {
    const feed = feedOf([blogPost('solar-tips', { ar: blogSeo('ar', AR), en: blogSeo('en', 'solar-tips') }, { slugAr: AR })]);
    const post = feed.blogPosts[0];
    expect(post.slugAr).toBe(AR);
    expect(blogPostLangSlug(post, 'en')).toBe('solar-tips');
    expect(blogPostLangSlug(post, 'ar')).toBe(AR);
  });

  it('no Arabic slug (or one equal to the English one) = the Arabic address is the English slug too', () => {
    const feed = feedOf([blogPost('plain', { en: blogSeo('en', 'plain') })]);
    const post = feed.blogPosts[0];
    expect(post.slugAr).toBeUndefined();
    expect(blogPostLangSlug(post, 'ar')).toBe('plain');

    const same = feedOf([blogPost('same', { en: blogSeo('en', 'same') }, { slugAr: 'same' })]);
    expect(same.blogPosts[0].slugAr).toBeUndefined();
  });

  it('an unusable Arabic slug (slash, punctuation) is dropped, and reported', () => {
    const { feed, warnings } = validateCmsFeed(
      { data: { schemaVersion: 1, pages: [], blogPosts: [blogPost('bad-ar', { en: blogSeo('en', 'bad-ar') }, { slugAr: 'نصائح/شمس' })] } },
      ROUTE_PATHS,
    );
    expect(feed.blogPosts[0].slugAr).toBeUndefined();
    expect(warnings.some((w) => w.includes('unusable Arabic slug'))).toBe(true);
  });

  it('two posts may not share an Arabic slug - the later one keeps its English slug in Arabic, and it is reported', () => {
    const { feed, warnings } = validateCmsFeed(
      {
        data: {
          schemaVersion: 1,
          pages: [],
          blogPosts: [
            blogPost('first', { en: blogSeo('en', 'first') }, { slugAr: AR }),
            blogPost('second', { en: blogSeo('en', 'second') }, { slugAr: AR }),
          ],
        },
      },
      ROUTE_PATHS,
    );
    const first = feed.blogPosts.find((p) => p.slug === 'first');
    const second = feed.blogPosts.find((p) => p.slug === 'second');
    expect(first?.slugAr).toBe(AR);
    expect(second?.slugAr).toBeUndefined();
    expect(warnings.some((w) => w.includes('share the Arabic slug'))).toBe(true);
  });

  it('blogPostFor finds the post by its OWN address in each language; resolveBlogPostSlug redirects from the other language\'s slug', () => {
    const feed = feedOf([blogPost('solar-tips', { ar: blogSeo('ar', AR), en: blogSeo('en', 'solar-tips') }, { slugAr: AR })]);
    expect(blogPostFor(feed, AR, 'ar')?.slug).toBe('solar-tips');
    expect(blogPostFor(feed, 'solar-tips', 'ar')).toBeUndefined();
    expect(blogPostFor(feed, 'solar-tips', 'en')?.slug).toBe('solar-tips');

    // An old/shared link using the English slug, browsed in Arabic, redirects to the Arabic one.
    const viaEn = resolveBlogPostSlug(feed, 'solar-tips', 'ar');
    expect(viaEn.post?.slug).toBe('solar-tips');
    expect(viaEn.redirectSlug).toBe(AR);
    // The correct address for the current language needs no redirect.
    expect(resolveBlogPostSlug(feed, AR, 'ar').redirectSlug).toBeUndefined();
    // An unknown slug resolves to nothing at all.
    expect(resolveBlogPostSlug(feed, 'unknown', 'ar')).toEqual({});
  });

  it('blogRoutes() carries pathAr only when the post has its own Arabic slug', () => {
    const feed = feedOf([
      blogPost('with-ar', { ar: blogSeo('ar', AR), en: blogSeo('en', 'with-ar') }, { slugAr: AR }),
      blogPost('without-ar', { en: blogSeo('en', 'without-ar') }),
    ]);
    const routes = blogRoutes(feed);
    expect(routes.find((r) => r.path === '/blog/with-ar')?.pathAr).toBe(`/blog/${AR}`);
    expect(routes.find((r) => r.path === '/blog/without-ar')?.pathAr).toBeUndefined();
  });

  it('a post\'s resolved SEO carries reciprocal hreflang alternates between its language versions', () => {
    const alternates = [{ hreflang: 'ar', href: `${SITE}/ar/blog/${AR}` }, { hreflang: 'en', href: `${SITE}/en/blog/solar-tips` }, { hreflang: 'x-default', href: `${SITE}/ar/blog/${AR}` }];
    const feed = feedOf([
      blogPost('solar-tips', { ar: blogSeo('ar', AR, { alternates }), en: blogSeo('en', 'solar-tips', { alternates }) }, { slugAr: AR }),
    ]);
    expect(feed.blogPosts[0].seo.en?.alternates).toEqual(alternates);
    expect(feed.blogPosts[0].seo.ar?.alternates).toEqual(alternates);
  });
});

describe('Blog Management - lookup helpers', () => {
  it('blogPostFor finds a post only in a language it is published in', () => {
    const feed = feedOf([blogPost('ar-only', { ar: blogSeo('ar', 'ar-only') }, { locales: ['ar'] })]);
    expect(blogPostFor(feed, 'ar-only', 'ar')?.slug).toBe('ar-only');
    expect(blogPostFor(feed, 'ar-only', 'en')).toBeUndefined();
    expect(blogPostFor(feed, 'unknown-slug', 'ar')).toBeUndefined();
  });

  it('publishedBlogPosts sorts newest first, defensively (never trusts the feed order blindly)', () => {
    const feed = feedOf([
      blogPost('older', { en: blogSeo('en', 'older') }, { publishedAt: '2026-01-01T00:00:00Z' }),
      blogPost('newer', { en: blogSeo('en', 'newer') }, { publishedAt: '2026-11-01T00:00:00Z' }),
    ]);
    expect(publishedBlogPosts(feed, 'en').map((p) => p.slug)).toEqual(['newer', 'older']);
  });
});

describe('Blog Management - route discovery (prerendering, sitemap)', () => {
  it('blogRoutes() produces one route per published post, at /blog/:slug', () => {
    const feed = feedOf([blogPost('solar-in-egypt', { ar: blogSeo('ar', 'solar-in-egypt'), en: blogSeo('en', 'solar-in-egypt') })]);
    const routes = blogRoutes(feed);
    expect(routes).toHaveLength(1);
    expect(routes[0]).toMatchObject({ path: '/blog/solar-in-egypt', page: 'blog-post', parent: '/blog' });
    expect(routes[0].langs).toEqual(['ar', 'en']);
  });

  it('excludes a language from the route when the post has no resolved SEO for it (never guesses)', () => {
    const feed = feedOf([blogPost('ar-only-route', { ar: blogSeo('ar', 'ar-only-route') }, { locales: ['ar', 'en'] })]);
    expect(blogRoutes(feed)[0].langs).toEqual(['ar']);
  });

  it('excludes a language the post itself marked noindex in', () => {
    const feed = feedOf([blogPost('partial-noindex', { ar: blogSeo('ar', 'partial-noindex'), en: blogSeo('en', 'partial-noindex', { indexable: false }) })]);
    expect(blogRoutes(feed)[0].langs).toEqual(['ar']);
  });

  it('allRoutes() includes the built-in /blog index plus every published post', () => {
    const feed = feedOf([blogPost('x', { en: blogSeo('en', 'x') })]);
    const all = allRoutes(feed);
    expect(all.some((r) => r.path === '/blog')).toBe(true);
    expect(all.some((r) => r.path === '/blog/x')).toBe(true);
  });

  it('an empty or missing feed contributes no blog routes', () => {
    expect(blogRoutes(null)).toEqual([]);
    expect(blogRoutes(feedOf([]))).toEqual([]);
  });
});

describe('Blog Management - structured data', () => {
  it('blogPostingJsonLd produces a well-formed BlogPosting node from only the stated facts', () => {
    const data = blogPostingJsonLd({
      base: SITE,
      lang: 'en',
      url: `${SITE}/en/blog/solar-in-egypt`,
      headline: 'Solar in Egypt',
      description: 'A guide to solar in Egypt.',
      datePublished: '2026-11-10T10:00:00Z',
      authorName: 'Jane Doe',
      image: `${SITE}/images/solar.jpg`,
    });
    expect(data['@type']).toBe('BlogPosting');
    expect(data.headline).toBe('Solar in Egypt');
    expect(data.datePublished).toBe('2026-11-10T10:00:00Z');
    expect(data.author).toEqual({ '@type': 'Person', name: 'Jane Doe' });
    expect(data.publisher).toEqual({ '@id': `${SITE}/#organization` });
    expect(data.image).toEqual([`${SITE}/images/solar.jpg`]);
  });

  it('omits datePublished/image when not given, never inventing a fact the post does not state', () => {
    const data = blogPostingJsonLd({ base: SITE, lang: 'en', url: `${SITE}/en/blog/x`, headline: 'X', description: 'D', datePublished: null, authorName: 'Reservia', image: null });
    expect(data).not.toHaveProperty('datePublished');
    expect(data).not.toHaveProperty('image');
  });
});

describe('Blog Management - article body images', () => {
  it('withLazyImages adds lazy loading to body images without touching their source or an explicit loading attribute', async () => {
    const { withLazyImages } = await import('../cms/blog');
    const html = '<p>a</p><img src="https://res.cloudinary.com/x/a.png" alt="A" /><img loading="eager" src="https://x/b.png" /><p>imgs are text here</p>';
    expect(withLazyImages(html)).toBe('<p>a</p><img loading="lazy" decoding="async" src="https://res.cloudinary.com/x/a.png" alt="A" /><img loading="eager" src="https://x/b.png" /><p>imgs are text here</p>');
    expect(withLazyImages('')).toBe('');
  });
});

describe('Blog Management - canonical, hreflang and sitemap addresses', () => {
  const AR = 'سعر-لوح-طاقة-شمسية';
  const ROUTE = '/blog/solar-price';
  const EN_URL = `${SITE}/en/blog/solar-price`;
  const AR_URL = `${SITE}/ar${encodePath(`/blog/${AR}`)}`;
  // The CMS has the site address saved WITHOUT www, as it was in production (27 Dec 2026).
  const CMS_SITE = 'https://example.com';
  const cmsSeo = (lang: 'ar' | 'en', slug: string, over: Record<string, unknown> = {}) => {
    const url = `${CMS_SITE}/${lang}${encodePath(`/blog/${slug}`)}`;
    return blogSeo(lang, slug, { url, canonical: url, alternates: [{ hreflang: lang, href: url }], ...over });
  };
  const typed = (canonical: string) => ({ canonical, warnings: ['canonical_overridden'] });
  const feedWith = (en: Record<string, unknown> = {}, ar: Record<string, unknown> = {}) =>
    feedOf([blogPost('solar-price', { ar: cmsSeo('ar', AR, ar), en: cmsSeo('en', 'solar-price', en) }, { slugAr: AR })]);
  const urls = (lang: 'ar' | 'en', feed: CmsFeed) => pageUrls(SITE, lang, findRoute(ROUTE, feed)!, feed)!;

  it('each language is its own canonical on the website domain, whatever address the CMS has saved', () => {
    const feed = feedWith();
    const alternates = [{ hreflang: 'ar', href: AR_URL }, { hreflang: 'en', href: EN_URL }, { hreflang: 'x-default', href: AR_URL }];
    expect(urls('en', feed)).toEqual({ canonical: EN_URL, alternates });
    expect(urls('ar', feed)).toEqual({ canonical: AR_URL, alternates });
    const sitemap = sitemapXml(SITE, feed)!;
    expect(sitemap).toContain(`<loc>${EN_URL}</loc>`);
    expect(sitemap).toContain(`<loc>${AR_URL}</loc>`);
    expect(sitemap).not.toContain(CMS_SITE);
  });

  it('an address typed in the CMS for this site is put on the website domain, without query or hash', () => {
    const feed = feedWith(typed(`${CMS_SITE}/en/blog/other/?utm_source=x#top`));
    expect(urls('en', feed)).toEqual({ canonical: `${SITE}/en/blog/other`, alternates: [] });
    expect(urls('ar', feed)).toEqual({ canonical: AR_URL, alternates: [] });
    expect(sitemapXml(SITE, feed)).not.toContain(`<loc>${EN_URL}</loc>`);
  });

  it('a typed address that is the page itself, or a page in the other language, changes nothing', () => {
    for (const address of [`${SITE}/en/blog/solar-price`, `${CMS_SITE}/en/blog/solar-price/?utm_source=x`, `${CMS_SITE}/ar/blog/${AR}`, `${CMS_SITE}/`]) {
      expect(urls('en', feedWith(typed(address))), address).toEqual(urls('en', feedWith()));
    }
    expect(urls('ar', feedWith({}, typed(`${CMS_SITE}/ar/blog/${AR}`))).canonical).toBe(AR_URL);
  });

  it('a typed address on another website is kept as typed', () => {
    expect(urls('en', feedWith(typed('https://partner.example.org/article'))).canonical).toBe('https://partner.example.org/article');
  });

  it('no address at all without a production domain', () => {
    const feed = feedWith();
    expect(pageUrls('', 'en', findRoute(ROUTE, feed)!, feed)).toBeNull();
  });

  it('the language switch leads to the post at its own address in the other language', () => {
    expect(localizePath(ROUTE, 'ar', feedWith())).toBe(`/blog/${AR}`);
    expect(localizePath(ROUTE, 'en', feedWith())).toBe(ROUTE);
  });
});
