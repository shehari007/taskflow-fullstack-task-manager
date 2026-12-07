import type { PublicSettings } from '@/types/api';

/**
 * The social preview image for a page, in the shape `openGraph.images` takes.
 *
 * Every page that sets its own `openGraph` needs this. Next.js merges metadata
 * one top-level key at a time, so a page's `openGraph` replaces the root
 * layout's whole object, image included, rather than adding to it. Without
 * this the landing, legal and contact pages all shipped without `og:image`.
 */
export function ogImages(settings: PublicSettings) {
  const { branding } = settings;
  const url = branding.ogImageAttachmentId
    ? `/api/attachments/${branding.ogImageAttachmentId}`
    : '/og';
  return [{ url, width: 1200, height: 630, alt: branding.siteName }];
}
