import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Bricolage_Grotesque, Geist, Geist_Mono } from 'next/font/google';
import { ThemeProvider, themeInitScript } from '@/providers/ThemeProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import { CookieConsent } from '@/components/consent/CookieConsent';
import { AnalyticsTracker } from '@/components/analytics/AnalyticsTracker';
import { getCurrentUser, getPublicSettings } from '@/lib/server-api';
import { FALLBACK_SETTINGS } from '@/lib/settings-defaults';
import { ogImages } from '@/lib/seo';
import './globals.css';

/*
 * Three families, each with one job: Geist for the interface, Bricolage
 * Grotesque for headings, and Geist Mono for anything that is data (dates,
 * counts, versions, keyboard keys). All three are variable fonts, so each is a
 * single file however many weights the pages use.
 *
 * `swap` shows fallback text immediately rather than blocking paint on the
 * webfont, which is what the "avoid invisible text" audit checks for.
 */
const sans = Geist({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  // Only the display cut is used, so the width and optical-size axes are left
  // at their defaults rather than shipped.
  axes: ['opsz'],
});

/**
 * Page metadata, built from the CMS at request time.
 *
 * Titles, descriptions, Open Graph images and verification tags are all
 * editable from the root control panel, so this cannot be a static object.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getPublicSettings()) ?? FALLBACK_SETTINGS;
  const { seo, branding } = settings;

  const base = seo.canonicalBaseUrl || process.env.NEXT_PUBLIC_SITE_URL || '';
  // Without an uploaded image, `/og` draws a 1200x630 card from the branding
  // settings. The square logo used before was cropped badly by every network
  // that renders `summary_large_image`.
  const ogImage = branding.ogImageAttachmentId
    ? `/api/attachments/${branding.ogImageAttachmentId}`
    : '/og';

  return {
    ...(base ? { metadataBase: new URL(base) } : {}),
    title: {
      default: seo.defaultTitle,
      template: seo.titleTemplate,
    },
    description: seo.defaultDescription,
    applicationName: branding.siteName,
    keywords: seo.keywords,
    authors: [{ name: seo.organization.name || branding.siteName }],
    creator: seo.organization.name || branding.siteName,

    /*
     * Staging deployments set indexingEnabled=false so a preview never competes
     * with production in search results.
     */
    robots: seo.indexingEnabled
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false, nocache: true },

    openGraph: {
      type: 'website',
      siteName: branding.siteName,
      title: seo.defaultTitle,
      description: seo.defaultDescription,
      images: ogImages(settings),
      ...(base ? { url: base } : {}),
    },

    twitter: {
      card: 'summary_large_image',
      title: seo.defaultTitle,
      description: seo.defaultDescription,
      images: [ogImage],
      ...(seo.twitterHandle ? { creator: seo.twitterHandle } : {}),
    },

    icons: {
      icon: branding.faviconAttachmentId
        ? `/api/attachments/${branding.faviconAttachmentId}`
        : '/favicon.ico',
      apple: '/logo192.png',
    },

    ...(seo.verification.google || seo.verification.bing
      ? {
          verification: {
            ...(seo.verification.google ? { google: seo.verification.google } : {}),
            ...(seo.verification.bing ? { other: { 'msvalidate.01': seo.verification.bing } } : {}),
          },
        }
      : {}),

    alternates: base ? { canonical: '/' } : undefined,
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Never lock zoom: pinch-to-zoom is an accessibility requirement.
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#121210' },
  ],
};

/**
 * Serialise a value for embedding inside a `<script>` element.
 *
 * `JSON.stringify` escapes quotes and backslashes but leaves `<` alone, so a
 * value containing the literal text `</script>` closes the element early and
 * everything after it is parsed as HTML. These values come from the CMS, which
 * means an administrator could otherwise store markup that runs as script for
 * every visitor, including root, whose session that script could then use.
 *
 * Escaping `<` to its `\u003c` JSON escape is the standard fix: the parsed
 * value is byte-for-byte identical, but the text `</script>` can no longer
 * appear in the document. `\u2028` and `\u2029` are escaped for the same
 * reason: they are literal line terminators in JavaScript but legal inside a
 * JSON string.
 */
function toJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = (await getPublicSettings()) ?? FALLBACK_SETTINGS;
  const user = await getCurrentUser();

  /** JSON-LD so search engines can render a rich result for the organisation. */
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.seo.organization.name || settings.branding.siteName,
    ...(settings.seo.organization.legalName
      ? { legalName: settings.seo.organization.legalName }
      : {}),
    ...(settings.seo.organization.website ? { url: settings.seo.organization.website } : {}),
    ...(settings.seo.organization.email
      ? { contactPoint: { '@type': 'ContactPoint', email: settings.seo.organization.email } }
      : {}),
    description: settings.seo.defaultDescription,
  };

  const siteUrl = (settings.seo.canonicalBaseUrl || process.env.NEXT_PUBLIC_SITE_URL || '').replace(
    /\/$/,
    '',
  );

  /** Names the site itself, which is what search engines show as the result's site name. */
  const websiteJsonLd = siteUrl
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: settings.branding.siteName,
        url: `${siteUrl}/`,
        description: settings.seo.defaultDescription,
        inLanguage: 'en',
      }
    : null;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${display.variable}`}
    >
      <head>
        {/*
          Must run before first paint. See themeInitScript. `next/script` with
          `beforeInteractive` is the supported way to put an inline script ahead
          of hydration: a raw <script> element rendered by a component makes
          React warn on every client render and is never executed by it.
        */}
        <Script id="tf-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(organizationJsonLd) }}
        />
        {websiteJsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: toJsonLd(websiteJsonLd) }}
          />
        ) : null}
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider branding={settings.branding}>
          <AuthProvider initialUser={user} settings={settings}>
            {children}
            {settings.legal.cookieBannerEnabled ? <CookieConsent legal={settings.legal} /> : null}
            {settings.features.analyticsEnabled ? <AnalyticsTracker /> : null}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
