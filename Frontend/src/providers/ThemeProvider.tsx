'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { App as AntApp, ConfigProvider, theme as antTheme } from 'antd';
import type { BrandingSettings } from '@/types/api';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  mode: ThemeMode;
  /** The mode actually in effect, with `system` already resolved. */
  resolved: 'light' | 'dark';
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useThemeMode(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used inside ThemeProvider');
  }
  return context;
}

export const THEME_STORAGE_KEY = 'taskflow-theme';

/**
 * Runs before first paint to apply the stored theme.
 *
 * Without this the page renders light, then flips to dark once React hydrates:
 * a white flash on every load for dark-mode users. Inlining it in <head> is the
 * only way to beat the first paint.
 */
export const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}') || 'system';
    var dark = stored === 'dark' ||
      (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

/** Neutrals for each scheme. Kept in step with the custom properties in `globals.css`. */
const LIGHT_NEUTRALS = {
  bg: '#f6f5f1',
  surface: '#ffffff',
  raised: '#ffffff',
  sunken: '#efede7',
  border: '#e3e0d8',
  borderSubtle: '#ecebe5',
  text: '#1b1a17',
  muted: '#64615a',
  subtle: '#75726a',
  shadow: '0 24px 48px -28px rgba(27, 26, 23, 0.28), 0 2px 6px -2px rgba(27, 26, 23, 0.06)',
};

const DARK_NEUTRALS = {
  bg: '#121210',
  surface: '#1a1a17',
  raised: '#22221e',
  sunken: '#0e0e0c',
  border: '#2e2d29',
  borderSubtle: '#252420',
  text: '#edebe5',
  muted: '#a3a097',
  subtle: '#8a867c',
  shadow: '0 24px 48px -28px rgba(0, 0, 0, 0.7), 0 2px 6px -2px rgba(0, 0, 0, 0.4)',
};

function channelLuminance(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function mixWithWhite(hex: string, amount: number): string {
  const channel = (offset: number) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16);
    return Math.round(value + (255 - value) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

/**
 * Lighten a brand colour until it reads against the dark background.
 *
 * The branding colours are a single value an administrator picks, usually
 * against the light theme. A deep ink blue that looks right on paper is close
 * to invisible on near-black, which turns focus rings, links and the selected
 * navigation item into guesswork. This mixes in white, a little at a time,
 * until the colour clears 3:1 against the dark page (the WCAG minimum for
 * interface components), and stops there so the hue survives.
 */
function liftForDark(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const background = luminance(DARK_NEUTRALS.bg);
  let colour = hex;
  for (let step = 0; step < 10; step += 1) {
    const ratio = (luminance(colour) + 0.05) / (background + 0.05);
    if (ratio >= 3.6) return colour;
    colour = mixWithWhite(hex, (step + 1) * 0.06);
  }
  return colour;
}

function systemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({
  branding,
  children,
}: {
  branding: BrandingSettings;
  children: React.ReactNode;
}) {
  /*
   * Starts at 'system' on both server and client so the markup matches during
   * hydration; the real stored value is read in the effect below. The inline
   * script above has already painted the correct colours, so this never shows.
   */
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      setModeState(stored);
    }
    setSystemDark(systemPrefersDark());

    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const resolved: 'light' | 'dark' = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }, [resolved]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
  }, []);

  /**
   * Ant Design tokens, seeded from the CMS branding section so an administrator
   * can restyle the whole app without touching code.
   *
   * The neutrals mirror the CSS custom properties in `globals.css`; the two
   * have to agree or an Ant Design surface sits visibly apart from the page
   * around it.
   */
  const antdTheme = useMemo(() => {
    const dark = resolved === 'dark';
    const n = dark ? DARK_NEUTRALS : LIGHT_NEUTRALS;
    const primary = dark ? liftForDark(branding.primaryColor) : branding.primaryColor;
    const accent = dark ? liftForDark(branding.accentColor) : branding.accentColor;
    const radius = branding.borderRadius;

    return {
      algorithm: dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      token: {
        colorPrimary: primary,
        colorSuccess: accent,
        colorInfo: primary,
        colorLink: primary,
        borderRadius: radius,
        borderRadiusLG: radius + 4,
        borderRadiusSM: Math.max(radius - 2, 2),
        colorBgLayout: n.bg,
        colorBgContainer: n.surface,
        colorBgElevated: n.raised,
        colorBorder: n.border,
        colorBorderSecondary: n.borderSubtle,
        colorSplit: n.borderSubtle,
        colorText: n.text,
        colorTextSecondary: n.muted,
        colorTextTertiary: n.subtle,
        colorTextDescription: n.muted,
        colorFillAlter: n.sunken,
        fontFamily:
          "var(--font-sans), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontFamilyCode: 'var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace',
        boxShadow: n.shadow,
        boxShadowSecondary: n.shadow,
        controlOutline: 'transparent',
        motionDurationMid: '0.16s',
      },
      components: {
        Layout: { bodyBg: n.bg, headerBg: n.bg, siderBg: n.bg },
        Card: { borderRadiusLG: radius + 4, headerFontSize: 15 },
        Modal: { borderRadiusLG: radius + 6 },
        Button: {
          controlHeight: 36,
          fontWeight: 550,
          primaryShadow: 'none',
          defaultShadow: 'none',
          dangerShadow: 'none',
        },
        Input: { controlHeight: 38, activeShadow: 'none' },
        InputNumber: { controlHeight: 38, activeShadow: 'none' },
        Select: { controlHeight: 38 },
        DatePicker: { controlHeight: 38, activeShadow: 'none' },
        Table: { headerBg: n.sunken, headerColor: n.muted, rowHoverBg: n.sunken },
        Tag: { defaultBg: n.sunken, defaultColor: n.muted },
        Segmented: { trackBg: n.sunken },
        Menu: { itemBg: 'transparent', subMenuItemBg: 'transparent' },
        Tooltip: { colorBgSpotlight: dark ? '#2b2a26' : '#1b1a17' },
      },
    };
  }, [resolved, branding.primaryColor, branding.accentColor, branding.borderRadius]);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolved, setMode }),
    [mode, resolved, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>
      {/* AntdRegistry collects Ant Design's generated CSS during SSR so the
          server-rendered HTML is already styled. Without it the first paint is
          unstyled markup. */}
      <AntdRegistry>
        <ConfigProvider theme={antdTheme}>
          {/* Provides the App.useApp() context that message/notification/modal
              hooks require; the static antd.message API does not pick up theme
              tokens. */}
          <AntApp>{children}</AntApp>
        </ConfigProvider>
      </AntdRegistry>
    </ThemeContext.Provider>
  );
}
