import { Platform } from 'react-native';

// Tokens from design/DESIGN.md (palette P38 ultramarine pulse, token-checked for AA).
export const colors = {
  bg: '#F4F4FC',
  surface: '#FFFFFF',
  surfaceAlt: '#ECECF8',
  accent: '#3F4BFF',
  accentPressed: '#3742E0',
  accentTint: '#E6E8FF',
  gold: '#FFD166',
  goldStrong: '#C58500',
  goldTint: '#FFF6DE',
  text: '#0C0D1F',
  text2: '#45475F',
  text3: '#6A6C85',
  border: '#DCDDF0',
  borderStrong: '#8B92BE',
  white: '#FFFFFF',
  successText: '#0E7C3A',
  successTint: '#E3F4E9',
  danger: '#CE2020',
  bubble: 'rgba(12,13,31,0.62)',
  scrim: 'rgba(12,13,31,0.55)',
  photoFade: ['rgba(12,13,31,0)', 'rgba(12,13,31,0.88)'] as const,
  hero: ['#3F4BFF', '#3742E0'] as const,
};

export const font = {
  regular: 'KumbhSans_400Regular',
  medium: 'KumbhSans_500Medium',
  semibold: 'KumbhSans_600SemiBold',
  bold: 'KumbhSans_700Bold',
  display: 'Anton_400Regular',
};

// Display 32, Title 20, Body 16, Label 14, Caption 13. Large text (default on) scales by 1.1.
export const size = { display: 32, title: 20, body: 16, label: 14, caption: 13 };
export const radius = { card: 20, control: 14, input: 12, poster: 14, sheet: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, edge: 20 };

// Soft shadow on iOS. Android draws a hairline border instead of elevation: the capture
// emulator's software GPU exited as soon as Home drew its elevated cards (runs 1-6).
export const shadow = Platform.select({
  ios: { shadowColor: '#0C0D1F', shadowOpacity: 0.06, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },
  default: { borderWidth: 1, borderColor: '#DCDDF0' },
}) as object;

// Full-bleed layer for photos and gradients. Explicit edges + size: StyleSheet.absoluteFill
// did not size <Image> on Android here (the welcome photo only covered the top third).
export const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' } as const;
