import type { MetadataRoute } from 'next';
import { getPublicSettings } from '@/lib/server-api';
import { FALLBACK_SETTINGS } from '@/lib/settings-defaults';

/**
 * Sitemap for the publicly reachable, indexable pages.
 *
 * A URL belongs here only if a crawler that follows it gets a 200 and is
 * allowed to index what it finds. That rules out:
 *
 * - the dashboard, task and admin routes, which redirect anonymous visitors;
 * - /login and /register, which render but are `noindex` (see the auth
 *   layout), and listing a noindex page is reported in Search Console as
 *   "Submitted URL marked noindex";
 * - the home page when the landing page is switched off, because it then
 *   redirects to /login;
 * - a policy whose text has not been written yet, which renders an empty state
 *   and is marked noindex for the same reason.
 *
 * `lastModified` is only sent where there is a real date behind it. A sitemap
 * that stamps every URL with the time of the request teaches search engines to
 * ignore the field altogether.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = (await getPublicSettings()) ?? FALLBACK_SETTINGS;
  const base = (settings.seo.canonicalBaseUrl || process.env.NEXT_PUBLIC_SITE_URL || '').replace(
    /\/$/,
    '',
  );

  // Without a configured base URL a sitemap of relative paths is invalid, so
  // emit nothing rather than something a crawler will reject.
  if (!base || !settings.seo.indexingEnabled) return [];

  const entries: MetadataRoute.Sitemap = [];

  if (settings.features.publicLandingEnabled) {
    entries.push({ url: `${base}/`, changeFrequency: 'weekly', priority: 1 });
  }

  entries.push({ url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.4 });

  const policies = [
    ['privacy', settings.legal.privacy],
    ['terms', settings.legal.terms],
    ['cookies', settings.legal.cookies],
  ] as const;

  for (const [slug, doc] of policies) {
    if (!doc.body.trim()) continue;
    const effective = doc.effectiveDate ? new Date(doc.effectiveDate) : null;
    entries.push({
      url: `${base}/legal/${slug}`,
      ...(effective && !Number.isNaN(effective.getTime()) ? { lastModified: effective } : {}),
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  }

  return entries;
}
