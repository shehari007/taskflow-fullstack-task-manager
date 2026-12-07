import { describe, expect, it } from 'vitest';
import {
  PUBLIC_SETTINGS_KEYS,
  ROOT_ONLY_SETTINGS_KEYS,
  SETTINGS_KEYS,
  SETTINGS_REGISTRY,
  defaultsFor,
} from './settings.js';

describe('site settings', () => {
  it.each(SETTINGS_KEYS)('ships defaults for "%s" that pass its own schema', (key) => {
    const result = SETTINGS_REGISTRY[key].schema.safeParse(defaultsFor(key));
    expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
  });

  it('serves every section the web app reads before sign-in', () => {
    // The landing page, footer, legal pages and sign-in screen all render from
    // these. A section dropped from the public set would fall back to defaults
    // for every anonymous visitor without any error.
    for (const key of ['branding', 'seo', 'footer', 'legal', 'about', 'features'] as const) {
      expect(PUBLIC_SETTINGS_KEYS).toContain(key);
    }
  });

  it('keeps every root-only section a registered key', () => {
    for (const key of ROOT_ONLY_SETTINGS_KEYS) {
      expect(SETTINGS_KEYS).toContain(key);
    }
  });

  it('returns a fresh copy of the defaults, so a caller cannot mutate them', () => {
    const first = defaultsFor('branding');
    first.siteName = 'Changed';
    expect(defaultsFor('branding').siteName).toBe('TaskFlow');
  });

  it('ships branding colours as six-digit hex values', () => {
    const { primaryColor, accentColor } = defaultsFor('branding');
    expect(primaryColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(accentColor).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('keeps the default description within what search results display', () => {
    expect(defaultsFor('seo').defaultDescription.length).toBeLessThanOrEqual(160);
  });
});
