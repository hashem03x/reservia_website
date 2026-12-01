import { lazy, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { cmsFeed } from '../content/cmsFeed';
import { managedPageFor } from '../content/cms';
import { resolveLocalPath, splitPath } from '../content/seoHead';

const CmsPage = lazy(() => import('../pages/CmsPage'));

/**
 * A built-in route that an editor may have rebuilt in the CMS: when a MANAGED page is published at
 * this path, its sections render instead of the built-in page; otherwise the built-in page does.
 */
export function CmsRoute({ path, fallback }: { path: string; fallback: ReactNode }) {
  return managedPageFor(cmsFeed, path) ? <CmsPage path={path} /> : <>{fallback}</>;
}

/**
 * The catch-all: a CMS-only page at this path, else the not-found page. A CMS page may have its own
 * Arabic slug: its Arabic URL resolves here, and an Arabic URL with its English slug (an older link)
 * is redirected to the Arabic one.
 */
export function CmsCatchAll({ fallback }: { fallback: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const { lang, path: local } = splitPath(pathname);
  const { route, redirectTo } = lang ? resolveLocalPath(local, lang, cmsFeed) : {};
  if (redirectTo && managedPageFor(cmsFeed, route?.path ?? '')) return <Navigate to={`${redirectTo}${search}${hash}`} replace />;
  const path = route?.path ?? local;
  return managedPageFor(cmsFeed, path) ? <CmsPage path={path} /> : <>{fallback}</>;
}
