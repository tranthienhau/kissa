import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { useApp } from '../store';
import { colors, font, size } from '../theme/tokens';

type Variant = 'display' | 'hero' | 'title' | 'body' | 'label' | 'caption' | 'overline';

const styles: Record<Variant, TextStyle> = {
  display: { fontFamily: font.display, fontSize: size.display, lineHeight: 40, color: colors.text, textTransform: 'uppercase' },
  hero: { fontFamily: font.display, fontSize: 26, lineHeight: 32, color: colors.text, textTransform: 'uppercase' },
  title: { fontFamily: font.semibold, fontSize: size.title, lineHeight: 28, color: colors.text },
  body: { fontFamily: font.regular, fontSize: size.body, lineHeight: 24, color: colors.text },
  label: { fontFamily: font.semibold, fontSize: size.label, lineHeight: 20, color: colors.text },
  caption: { fontFamily: font.medium, fontSize: size.caption, lineHeight: 18, color: colors.text2 },
  overline: { fontFamily: font.bold, fontSize: size.caption, lineHeight: 18, letterSpacing: 1, textTransform: 'uppercase', color: colors.text2 },
};

/** Text that follows the reading-comfort setting: body sizes grow 10% with Large text on. */
export function T({ variant = 'body', bold, style, ...rest }: TextProps & { variant?: Variant; bold?: boolean }) {
  const large = useApp((s) => s.largeText);
  const base = styles[variant];
  const grow = large && variant !== 'display' && variant !== 'hero';
  return (
    <RNText
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[base, grow && { fontSize: (base.fontSize ?? 16) * 1.1, lineHeight: (base.lineHeight ?? 22) * 1.1 }, bold && { fontFamily: font.bold }, style]}
    />
  );
}
