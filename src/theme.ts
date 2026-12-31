import { createContext, use } from 'react';
import type { TextStyle } from 'react-native';

/** Every colour in the app lives here. Change a value once and every screen follows. */
const fan = {
  background: '#1B1025',
  card: '#2B1C38',
  deep: '#10081A',
  line: '#402E50',
  edge: '#8F7D9C',
  text: '#FFF6EC',
  muted: '#C9BBD1',
  accent: '#FF7A62',
  onAccent: '#1B1025',
};

export type Colors = typeof fan;

export const fanColors: Colors = fan;

/** The artist side looks different, so people always know which side they are on. */
export const artistColors: Colors = {
  background: '#06282B',
  card: '#0E3A3D',
  deep: '#031A1C',
  line: '#1F5054',
  edge: '#6F9FA0',
  text: '#F3FBF6',
  muted: '#B2D0CD',
  accent: '#6FE3BE',
  onAccent: '#06282B',
};

export const ColorContext = createContext<Colors>(fanColors);
export const useColors = () => use(ColorContext);

/** Names given to the font files loaded in src/app/_layout.tsx. */
export const fonts = {
  body: 'Archivo_400Regular',
  strong: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
  wide: 'ArchivoWide_800ExtraBold',
} as const;

export const textStyles = {
  title: { fontFamily: fonts.wide, fontSize: 28, lineHeight: 32, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.wide, fontSize: 18, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  strong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.strong, fontSize: 15, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export const gutter = 20;
