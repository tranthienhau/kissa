import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, View } from 'react-native';
import { useApp } from '../store';
import type { Series } from '../data/catalog';
import { colors, font, radius, fill } from '../theme/tokens';
import { Progress } from './Bits';
import { ScalePressable } from './Pressable';
import { T } from './Text';

/** 3:4 poster tile with the episode count chip bottom-left (shared poster component). */
export function Poster({ s, width, onPress, rank, showProgress, testID }: { s: Series; width: number; onPress: () => void; rank?: number; showProgress?: boolean; testID?: string }) {
  const lang = useApp((st) => st.lang);
  const p = useApp((st) => st.progress[s.id]);
  return (
    <ScalePressable testID={testID} accessibilityRole="button" accessibilityLabel={s.title} onPress={onPress} style={{ width }}>
      <View style={{ width, height: (width * 4) / 3, borderRadius: radius.poster, overflow: 'hidden', backgroundColor: colors.surfaceAlt }}>
        <Image source={s.poster} style={fill} resizeMode="cover" />
        <LinearGradient colors={['rgba(12,13,31,0)', 'rgba(12,13,31,0.75)']} style={styles.fade} />
        {rank ? <View style={styles.rankBox}><T style={styles.rank}>{rank}</T></View> : null}
        <View style={styles.count}>
          <T variant="caption" style={{ color: colors.white, fontFamily: font.semibold }}>{showProgress && p ? `EP ${p.ep} / ${s.episodes}` : `${s.episodes} EPs`}</T>
        </View>
      </View>
      {showProgress && p ? <View style={{ marginTop: 8 }}><Progress pct={(p.ep - 1 + p.pct) / s.episodes} /></View> : null}
      <T variant="label" numberOfLines={1} style={{ marginTop: 8 }}>{lang === 'hi' ? s.titleHi : s.title}</T>
      <T variant="caption" numberOfLines={1} style={{ color: colors.text3 }}>{s.genres.join(' - ')}</T>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  // Rank sits on a solid bubble: a text shadow (Android setShadowLayer) crashed the capture emulator.
  rankBox: { position: 'absolute', left: 8, top: 8, minWidth: 36, height: 40, borderRadius: 10, backgroundColor: colors.bubble, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  rank: { fontFamily: font.display, fontSize: 26, lineHeight: 32, color: colors.white },
  count: { position: 'absolute', left: 8, bottom: 8, backgroundColor: colors.bubble, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
});
