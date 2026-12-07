import type { PublicSettings } from '@/types/api';

/**
 * Fallback settings used when the API cannot be reached.
 *
 * These mirror the defaults in `Server/src/config/settings.ts`. Duplicating
 * them is deliberate: it means the marketing pages, the legal pages and the
 * sign-in screen still render correctly while the API is restarting or during
 * a first-boot deploy where the database has not been seeded yet.
 */
export const FALLBACK_SETTINGS: PublicSettings = {
  branding: {
    siteName: 'TaskFlow',
    tagline: 'The open-source task manager you host yourself.',
    logoText: 'TaskFlow',
    logoAttachmentId: null,
    logoDarkAttachmentId: null,
    faviconAttachmentId: null,
    ogImageAttachmentId: null,
    primaryColor: '#3150c4',
    accentColor: '#2f7d4f',
    borderRadius: 6,
  },
  seo: {
    titleTemplate: '%s · TaskFlow',
    defaultTitle: 'TaskFlow: Open-Source, Self-Hosted Task Manager',
    defaultDescription:
      'Free, open-source task manager you host yourself: priorities, due dates, a Kanban board, file attachments, six export formats and two-factor sign-in.',
    keywords: [
      'task manager',
      'self-hosted task manager',
      'open-source todo app',
      'kanban board',
      'productivity',
      'postgresql',
    ],
    indexingEnabled: true,
    canonicalBaseUrl: '',
    twitterHandle: '',
    organization: {
      name: 'TaskFlow',
      legalName: '',
      email: '',
      phone: '',
      addressLine: '',
      website: '',
    },
    verification: { google: '', bing: '' },
  },
  footer: {
    creditLine: 'Built with TaskFlow, open source under the MIT licence.',
    copyrightHolder: 'TaskFlow',
    copyrightTemplate: '© {year} {holder}. All rights reserved.',
    links: [
      { label: 'Privacy', href: '/legal/privacy' },
      { label: 'Terms', href: '/legal/terms' },
      { label: 'Cookies', href: '/legal/cookies' },
    ],
    social: [
      { platform: 'github', href: 'https://github.com/shehari007/taskflow-fullstack-task-manager' },
    ],
  },
  legal: {
    policyVersion: '1.0',
    contactEmail: '',
    cookieBannerEnabled: true,
    cookieBannerText:
      'We use strictly necessary cookies to keep you signed in. With your permission we also record anonymous usage analytics to help improve TaskFlow.',
    privacy: { title: 'Privacy Policy', body: '', effectiveDate: '' },
    terms: { title: 'Terms of Service', body: '', effectiveDate: '' },
    cookies: { title: 'Cookie Policy', body: '', effectiveDate: '' },
  },
  about: {
    version: '3.0.0',
    releaseChannel: 'stable',
    sidebarSubtitle: 'Task management',
    showVersion: true,
    showCredits: true,
    repositoryUrl: 'https://github.com/shehari007/taskflow-fullstack-task-manager',
    changelogUrl: 'https://github.com/shehari007/taskflow-fullstack-task-manager/releases',
    documentationUrl: '/docs/api',
    supportUrl: 'https://github.com/shehari007/taskflow-fullstack-task-manager/issues',
    authorName: 'Muhammad Sheharyar Butt',
    authorUrl: 'https://github.com/shehari007',
    creditTemplate: 'Built by {author}',
  },
  features: {
    registrationEnabled: true,
    requireMfaForPrivileged: false,
    attachmentsEnabled: true,
    analyticsEnabled: true,
    exportsEnabled: true,
    publicLandingEnabled: true,
    maintenanceMode: false,
    maintenanceMessage: 'TaskFlow is undergoing scheduled maintenance.',
  },
};
