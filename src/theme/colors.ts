export type Palette = {
  background: string;
  backgroundElevated: string;
  panel: string;
  panelSolid: string;
  glow: string;
  glowStrong: string;
  glowDim: string;
  // The soft light around lit lines, icons and titles inside every section.
  halo: string;
  // Fill for solid buttons: deep enough for a white label to read on.
  button: string;
  border: string;
  borderDim: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentTeal: string;
  danger: string;
  success: string;
  warning: string;
  overlay: string;
};

function rgba(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** The deep halo around a lit neon tube — the same deep tone solid buttons use. */
export const neonHalo = (c: Palette) => c.button;

/** The near-white centre of a lit neon tube: the theme's bright tone, mostly bleached out. */
export function neonCore({ glowStrong }: Palette) {
  const n = parseInt(glowStrong.slice(1), 16);
  const bleach = (c: number) => Math.round(c + (255 - c) * 0.72);
  return `rgb(${bleach((n >> 16) & 255)}, ${bleach((n >> 8) & 255)}, ${bleach(n & 255)})`;
}

function neon(glow: string, glowStrong: string, accent: string): Palette {
  return {
    background: '#000000',
    backgroundElevated: '#000000',
    panel: 'rgba(0, 0, 0, 0.82)',
    panelSolid: '#000000',

    glow,
    glowStrong,
    glowDim: rgba(glow, 0.35),
    halo: rgba(glow, 0.35),
    button: glow,
    border: rgba(glow, 0.5),
    borderDim: rgba(glow, 0.22),

    textPrimary: '#f1f2f3',
    textSecondary: '#8fa3b8',
    textMuted: '#6b7a8c',

    accentTeal: glow,
    danger: '#ff4d5e',
    success: '#3fe08a',
    warning: '#ffb648',

    overlay: 'rgba(0, 0, 0, 0.72)',
  };
}

const navy = neon('#5d84b8', '#9db8dc', '#4a7db0');
// Sampled from Queen Savannah's question-mark logo: pale ice-blue neon lines
// with a royal-blue halo around them, on pure black.
const blue: Palette = {
  ...neon('#A9DBF9', '#9CE4FC', '#A9DBF9'),
  glowDim: 'rgba(15, 110, 255, 0.55)',
  halo: '#235CFF',
  button: '#0a74f0',
  border: 'rgba(169, 219, 249, 0.85)',
  borderDim: 'rgba(169, 219, 249, 0.4)',
  textPrimary: '#ecf8ff',
  textSecondary: '#a9cef6',
  textMuted: '#7f9cc4',
};
const purple = neon('#a164f7', '#c49cfc', '#c74cf0');
const pink = neon('#f65aae', '#fc9ccf', '#f0426e');
const green = neon('#3eea86', '#7efcb2', '#22c96e');
const amber = neon('#f7b23b', '#fcd188', '#ed6f26');
const white = neon('#c7cfdb', '#f2f5fa', '#99a6ba');
const red = neon('#ff4d4d', '#ff9494', '#ff2e63');
const lime = neon('#c6f22d', '#e2fa8f', '#9fd91a');

const vintage: Palette = {
  background: '#131313',
  backgroundElevated: '#1b1a18',
  panel: 'rgba(30, 28, 25, 0.72)',
  panelSolid: '#191817',

  glow: '#d5cec4',
  glowStrong: '#ece5da',
  glowDim: 'rgba(213, 206, 196, 0.18)',
  halo: 'rgba(213, 206, 196, 0.18)',
  button: '#d5cec4',
  border: 'rgba(213, 206, 196, 0.42)',
  borderDim: 'rgba(213, 206, 196, 0.18)',

  textPrimary: '#ece7dd',
  textSecondary: '#a89f93',
  textMuted: '#8a8175',

  accentTeal: '#d5cec4',
  danger: '#c2564b',
  success: '#8a9a6b',
  warning: '#c99a4e',

  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const palettes = { navy, blue, purple, pink, green, amber, white, red, lime, vintage } as const;
export type ThemeName = keyof typeof palettes;

export const DEFAULT_THEME: ThemeName = 'blue';
export const colors = blue;
