import { ImageResponse } from 'next/og';
import { getPublicSettings } from '@/lib/server-api';
import { FALLBACK_SETTINGS } from '@/lib/settings-defaults';

/**
 * The default social preview card, 1200x630.
 *
 * Used by the root layout's Open Graph and Twitter tags whenever no image has
 * been uploaded in the control panel. Drawn from the branding settings, so a
 * renamed or recoloured site gets a matching card without anyone opening an
 * image editor.
 *
 * A route handler rather than an `opengraph-image` file: Next.js gives a file
 * convention priority over `generateMetadata`, which would silently override
 * an image the administrator did upload.
 */
export const revalidate = 3600;

const HEX = /^#[0-9a-f]{6}$/i;

export async function GET() {
  const { branding, about } = (await getPublicSettings()) ?? FALLBACK_SETTINGS;
  const brand = HEX.test(branding.primaryColor) ? branding.primaryColor : '#3150c4';
  const accent = HEX.test(branding.accentColor) ? branding.accentColor : '#2f7d4f';
  const name = branding.siteName.slice(0, 40);
  const tagline = branding.tagline.slice(0, 90);
  const version = about.version.trim();
  // Typed both ways in the control panel; never print "vv3.0.0".
  const versionLabel = /^v/i.test(version) ? version : `v${version}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px 64px 120px',
        backgroundColor: '#f6f5f1',
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 47px, rgba(27,26,23,0.07) 47px, rgba(27,26,23,0.07) 48px)',
        color: '#1b1a17',
        position: 'relative',
      }}
    >
      {/* The notebook margin line, as on the landing page. */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 0,
          bottom: 0,
          width: 3,
          backgroundColor: brand,
          opacity: 0.6,
        }}
      />

      <div
        style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: '#64615a' }}
      >
        <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: accent }} />
        {version ? `${versionLabel} · open source` : 'Open source'}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>
          {name}
        </div>
        {tagline ? (
          <div
            style={{
              marginTop: 28,
              maxWidth: 900,
              fontSize: 48,
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: -1.5,
              color: '#64615a',
            }}
          >
            {tagline}
          </div>
        ) : null}
      </div>

      <div style={{ display: 'flex', gap: 28, fontSize: 26, color: '#1b1a17' }}>
        {['Self-hosted', 'PostgreSQL', 'Kanban board', 'MIT licensed'].map((item) => (
          <div
            key={item}
            style={{
              display: 'flex',
              padding: '8px 18px',
              border: '2px solid #cfcbc1',
              borderRadius: 8,
              backgroundColor: '#ffffff',
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
