import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, RoundIcon, SectionHead } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Poster } from '../../components/Poster';
import { ScalePressable } from '../../components/Pressable';
import { T } from '../../components/Text';
import { SERIES, seriesById } from '../../data/catalog';
import { canWatch, FREE_EPISODES } from '../../logic/ledger';
import { useApp } from '../../store';
import { colors, radius, space } from '../../theme/tokens';

export default function SeriesDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = seriesById(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const lang = useApp((st) => st.lang);
  const account = useApp((st) => st.account);
  const saved = useApp((st) => st.saved.includes(s.id));
  const toggleSave = useApp((st) => st.toggleSave);
  const p = useApp((st) => st.progress[s.id]);
  const resume = p && p.pct < 1 ? p.ep : 1;
  const more = SERIES.filter((x) => x.id !== s.id).slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} testID="series-detail">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.poster}>
          <Image source={s.poster} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <LinearGradient colors={['rgba(12,13,31,0.45)', 'rgba(12,13,31,0)', 'rgba(244,244,252,0)', colors.bg]} locations={[0, 0.25, 0.75, 1]} style={StyleSheet.absoluteFill} />
          <View style={[styles.topRow, { top: insets.top + 8 }]}>
            <RoundIcon testID="detail-back" name="arrow-left" label="Back" dark onPress={() => router.back()} />
            <RoundIcon testID="detail-share" name="share-2" label="Share" dark onPress={() => useApp.getState().showToast('Link copied - share it on WhatsApp')} />
          </View>
          <View style={styles.stats}>
            <View style={styles.stat}><Icon name="star" size={16} color={colors.gold} /><T variant="label" style={{ color: colors.white }}>{s.rating}</T></View>
            <View style={styles.stat}><Icon name="eye" size={16} color={colors.white} /><T variant="label" style={{ color: colors.white }}>{s.views} views</T></View>
          </View>
        </View>

        <View style={{ paddingHorizontal: space.edge }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={`Free EP 1-${FREE_EPISODES}`} tone="success" />
            {s.isNew ? <Chip label="NEW" tone="gold" /> : null}
          </View>
          <T variant="display" style={{ marginTop: 10 }}>{lang === 'hi' ? s.titleHi : s.title}</T>
          <T variant="caption" style={{ marginTop: 2 }}>{s.episodes} episodes - {s.genres.join(' - ')} - Hindi</T>

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'center' }}>
            <Button testID="play-series" label={resume > 1 ? `Continue EP ${resume}` : 'Play EP 1'} icon="play" onPress={() => router.push(`/watch/${s.id}?ep=${resume}`)} style={{ flex: 1 }} />
            <ScalePressable testID="save-series" accessibilityRole="button" accessibilityLabel={saved ? 'Saved' : 'Save'} onPress={() => toggleSave(s.id)} style={[styles.saveBtn, saved && { backgroundColor: colors.accent, borderColor: colors.accent }]}>
              <Icon name="bookmark" size={22} color={saved ? colors.white : colors.accent} />
            </ScalePressable>
          </View>

          <SectionHead title="Story" />
          <T style={{ color: colors.text2 }}>{s.synopsis}</T>

          <SectionHead title={`Episodes (${s.episodes})`} action="See all" onAction={() => router.push(`/watch/${s.id}?ep=${resume}`)} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.edge, gap: 10 }}>
          {Array.from({ length: 14 }, (_, i) => i + 1).map((ep) => {
            const open = canWatch(account, s.id, ep, Date.now());
            return (
              <ScalePressable key={ep} testID={`detail-ep-${ep}`} accessibilityRole="button" accessibilityLabel={`Episode ${ep}`} onPress={() => router.push(`/watch/${s.id}?ep=${ep}`)} style={[styles.ep, !open && { backgroundColor: colors.surfaceAlt }]}>
                <T variant="label" style={{ color: open ? colors.text : colors.text3 }}>EP {ep}</T>
                {open ? <Icon name="play" size={14} color={colors.accent} /> : <Icon name="lock" size={14} color={colors.goldStrong} />}
              </ScalePressable>
            );
          })}
        </ScrollView>

        <View style={{ paddingHorizontal: space.edge }}><SectionHead title="You may also like" /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.edge, gap: 12 }}>
          {more.map((x) => <Poster key={x.id} s={x} width={120} onPress={() => router.push(`/series/${x.id}`)} />)}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { height: 420, backgroundColor: colors.text, overflow: 'hidden' },
  topRow: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  stats: { position: 'absolute', left: 20, bottom: 72, flexDirection: 'row', gap: 8 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.bubble, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  saveBtn: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.accent, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  ep: { minWidth: 76, height: 56, borderRadius: radius.input, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
