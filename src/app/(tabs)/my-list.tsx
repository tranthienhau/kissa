import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CoinPill } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Poster } from '../../components/Poster';
import { ScalePressable } from '../../components/Pressable';
import { T } from '../../components/Text';
import { seriesById } from '../../data/catalog';
import { img } from '../../data/images';
import { useT } from '../../i18n';
import { useApp } from '../../store';
import { colors, radius, shadow, space } from '../../theme/tokens';

export default function MyList() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = useT();
  const saved = useApp((s) => s.saved);
  const history = useApp((s) => s.history);
  const [tab, setTab] = useState<'saved' | 'history'>('saved');
  const items = (tab === 'saved' ? saved : history).map(seriesById);

  return (
    <ScrollView testID="my-list" style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: space.edge, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <T variant="display">{t('myList')}</T>
        <CoinPill />
      </View>
      <View style={styles.seg}>
        {(['saved', 'history'] as const).map((k) => {
          const on = tab === k;
          const n = (k === 'saved' ? saved : history).length;
          return (
            <ScalePressable key={k} testID={`seg-${k}`} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(k)} containerStyle={{ flex: 1 }} style={[styles.segItem, on && { backgroundColor: colors.accent }]}>
              <T variant="label" style={{ color: on ? colors.white : colors.text2 }}>{t(k)} ({n})</T>
            </ScalePressable>
          );
        })}
      </View>

      {items.length ? (
        <View style={styles.grid}>
          {items.map((s) => (
            <Poster key={s.id} testID={`list-${s.id}`} s={s} width={168} showProgress onPress={() => router.push(`/series/${s.id}`)} />
          ))}
        </View>
      ) : (
        <View style={styles.empty} testID="my-list-empty">
          <Image source={img.emptySofa} style={styles.emptyImg} resizeMode="cover" />
          <T variant="title" style={{ marginTop: 16, textAlign: 'center' }}>{tab === 'saved' ? 'Nothing saved yet' : 'Nothing watched yet'}</T>
          <T style={{ color: colors.text2, textAlign: 'center', marginTop: 4 }}>Tap Save on any series to keep it here.</T>
          <Button testID="browse-series" label="Browse series" iconRight="arrow-right" onPress={() => router.navigate('/home')} style={{ marginTop: 16, alignSelf: 'stretch' }} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seg: { flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, padding: 4, marginTop: 16 },
  segItem: { minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 20, marginTop: 20 },
  empty: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, marginTop: 20, alignItems: 'center', ...shadow },
  emptyImg: { width: '100%', height: 200, borderRadius: radius.control },
});
