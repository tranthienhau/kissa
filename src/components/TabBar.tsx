import { StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT, type Key } from '../i18n';
import { colors, font } from '../theme/tokens';
import { Icon, type IconName } from './Icon';
import { ScalePressable } from './Pressable';
import { T } from './Text';

// Shared nav from DESIGN.md: exactly Home, Rewards, My List, Profile; active = ultramarine.
const TABS: Record<string, { label: Key; icon: IconName }> = {
  index: { label: 'home', icon: 'home' },
  rewards: { label: 'rewards', icon: 'gift' },
  'my-list': { label: 'myList', icon: 'bookmark' },
  profile: { label: 'profile', icon: 'user' },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const active = state.index === i;
        const color = active ? colors.accent : colors.text3;
        return (
          <ScalePressable
            key={route.key}
            testID={`tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={t(tab.label)}
            onPress={() => !active && navigateToTab(route.key)}
            containerStyle={{ flex: 1 }}
            style={styles.item}
          >
            <Icon name={tab.icon} color={color} size={24} />
            <T variant="caption" style={{ color, fontFamily: active ? font.bold : font.medium }}>{t(tab.label)}</T>
          </ScalePressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', gap: 2, minHeight: 52 },
});
