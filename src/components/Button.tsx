import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, font, radius } from '../theme/tokens';
import { Icon, type IconName } from './Icon';
import { ScalePressable } from './Pressable';
import { T } from './Text';

type Kind = 'primary' | 'secondary' | 'gold' | 'ghost' | 'onDark';

const look: Record<Kind, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.accent, fg: colors.white },
  secondary: { bg: colors.surface, fg: colors.accent, border: colors.accent },
  gold: { bg: colors.gold, fg: colors.text },
  ghost: { bg: 'transparent', fg: colors.accent },
  onDark: { bg: 'rgba(255,255,255,0.16)', fg: colors.white, border: 'rgba(255,255,255,0.4)' },
};

export function Button({ label, kind = 'primary', icon, iconRight, onPress, testID, small, disabled, busy, style }: { label: string; kind?: Kind; icon?: IconName; iconRight?: IconName; onPress?: () => void; testID?: string; small?: boolean; disabled?: boolean; busy?: boolean; style?: StyleProp<ViewStyle> }) {
  const l = look[kind];
  return (
    <ScalePressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || busy}
      onPress={onPress}
      containerStyle={style}
      style={[styles.btn, { backgroundColor: l.bg, borderColor: l.border ?? 'transparent', minHeight: small ? 44 : 52, paddingHorizontal: small ? 16 : 24, opacity: disabled ? 0.4 : 1 }]}
    >
      {busy ? <ActivityIndicator color={l.fg} /> : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={small ? 18 : 20} color={l.fg} /> : null}
          <T variant="label" style={{ color: l.fg, fontFamily: kind === 'gold' ? font.bold : font.semibold, fontSize: small ? 15 : 16 }}>{label}</T>
          {iconRight ? <Icon name={iconRight} size={small ? 18 : 20} color={l.fg} /> : null}
        </View>
      )}
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
