/**
 * Static color tokens. The app derives both light and dark palettes from these.
 * Keep this list short — the QR-customization color picker is a separate concern.
 */
export const palette = {
  // Brand
  brand: '#7C5CFF',
  brandDark: '#5B3FE3',
  accent: '#FFB85C',

  // Neutrals
  black: '#0B0B0F',
  ink: '#11131A',
  graphite: '#1A1D28',
  steel: '#2A2F3D',
  slate: '#5C6478',
  fog: '#A0A6B6',
  mist: '#D9DCE5',
  paper: '#F5F6FA',
  white: '#FFFFFF',

  // Semantic
  success: '#3DD68C',
  warning: '#FFB85C',
  danger: '#FF5C7A',
} as const;

export const lightTheme = {
  bg: palette.paper,
  surface: palette.white,
  surfaceAlt: '#EFF1F7',
  border: palette.mist,
  text: palette.ink,
  textMuted: palette.slate,
  textInverse: palette.white,
  brand: palette.brand,
  brandText: palette.white,
  danger: palette.danger,
  success: palette.success,
} as const;

export const darkTheme = {
  bg: palette.black,
  surface: palette.ink,
  surfaceAlt: palette.graphite,
  border: palette.steel,
  text: palette.white,
  textMuted: palette.fog,
  textInverse: palette.ink,
  brand: palette.brand,
  brandText: palette.white,
  danger: palette.danger,
  success: palette.success,
} as const;

export type Theme = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  brand: string;
  brandText: string;
  danger: string;
  success: string;
};
