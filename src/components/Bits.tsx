import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../store';
import { colors, font, radius, shadow } from '../theme/tokens';
import { Icon, type IconName } from './Icon';
import { ScalePressable } from './Pressable';
import { T } from './Text';

/** Gold coin disc used wherever coins show up. */
export function Coin({ size = 20 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.gold, borderWidth: Math.max(1.5, size / 12), borderColor: colors.goldStrong, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.36, height: size * 0.36, borderRadius: size, borderWidth: 1.5, borderColor: colors.goldStrong }} />
    </View>
  );
}

/** Coin balance pill (top right of Home, Rewards, store, unlock sheet). Taps through to the store. */
export function CoinPill({ testID = 'coin-pill', onDark, prefix }: { testID?: string; onDark?: boolean; prefix?: string }) {
  const coins = useApp((s) => s.account.coins);
  const router = useRouter();
  return (
    <ScalePressable testID={testID} accessibilityRole="button" accessibilityLabel={`${coins} coins, get more`} onPress={() => router.push('/coins')} style={[styles.pill, onDark && { backgroundColor: colors.bubble, borderColor: 'rgba(255,255,255,0.2)' }]}>
      <Coin size={18} />
      <T variant="label" bold style={{ color: onDark ? colors.white : colors.text }}>{prefix ? `${prefix} ${coins}` : coins}</T>
    </ScalePressable>
  );
}

export function Chip({ label, active, onPress, testID, tone = 'accent' }: { label: string; active?: boolean; onPress?: () => void; testID?: string; tone?: 'accent' | 'gold' | 'success' | 'dark' }) {
  const tones = {
    accent: active ? { bg: colors.accent, fg: colors.white } : { bg: colors.surface, fg: colors.text2 },
    gold: { bg: colors.gold, fg: colors.text },
    success: { bg: colors.successTint, fg: colors.successText },
    dark: { bg: colors.bubble, fg: colors.white },
  }[tone];
  const body = (
    <View style={[styles.chip, { backgroundColor: tones.bg }, tone === 'accent' && !active && { borderWidth: 1, borderColor: colors.border }]}>
      <T variant="caption" style={{ color: tones.fg, fontFamily: font.semibold }}>{label}</T>
    </View>
  );
  if (!onPress) return body;
  return <ScalePressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress}>{body}</ScalePressable>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function HeroCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={colors.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, style]}>
      {children}
    </LinearGradient>
  );
}

export function Progress({ pct, track = colors.surfaceAlt, fill = colors.accent, height = 4 }: { pct: number; track?: string; fill?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%`, height, backgroundColor: fill }} />
    </View>
  );
}

export function RoundIcon({ name, onPress, testID, label, dark }: { name: IconName; onPress?: () => void; testID?: string; label: string; dark?: boolean }) {
  return (
    <ScalePressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.round, dark ? { backgroundColor: colors.bubble } : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
      <Icon name={name} size={22} color={dark ? colors.white : colors.text} />
    </ScalePressable>
  );
}

export function SectionHead({ title, action, onAction, testID }: { title: string; action?: string; onAction?: () => void; testID?: string }) {
  return (
    <View style={styles.head}>
      <T variant="title">{title}</T>
      {action ? (
        <ScalePressable testID={testID} onPress={onAction} accessibilityRole="button">
          <T variant="label" style={{ color: colors.accent }}>{action}</T>
        </ScalePressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, minHeight: 40, ...shadow, shadowOpacity: 0.04 },
  chip: { borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, minHeight: 36, justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, ...shadow },
  hero: { borderRadius: radius.card, padding: 20 },
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 12 },
});
