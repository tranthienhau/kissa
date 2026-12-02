import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, RoundIcon, SectionHead } from '../components/Bits';
import { Icon } from '../components/Icon';
import { ScalePressable } from '../components/Pressable';
import { T } from '../components/Text';
import { GENRES, SERIES } from '../data/catalog';
import { img } from '../data/images';
import { colors, font, radius, shadow, space } from '../theme/tokens';

const GENRE_IMG = { Romance: img.coupleRooftop, Family: img.motherInLaw, Revenge: img.bridesRevenge, Billionaire: img.millionaire, Village: img.runawayBride };

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('bride');
  const needle = q.trim().toLowerCase();
  const results = needle ? SERIES.filter((s) => `${s.title} ${s.genres.join(' ')}`.toLowerCase().includes(needle)) : [];

  return (
    <ScrollView testID="search" style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: space.edge, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <RoundIcon testID="search-back" name="arrow-left" label="Back" onPress={() => router.back()} />
        <View style={styles.input}>
          <Icon name="search" size={20} color={colors.text3} />
          <TextInput testID="search-input" value={q} onChangeText={setQ} placeholder="Search drama, actor or genre" placeholderTextColor={colors.text3} style={styles.field} returnKeyType="search" />
          {q ? <ScalePressable testID="search-clear" accessibilityLabel="Clear" onPress={() => setQ('')} style={{ padding: 6 }}><Icon name="x" size={18} color={colors.text2} /></ScalePressable> : null}
        </View>
      </View>

      <T variant="overline" style={{ marginTop: 20, marginBottom: 8 }}>Recent searches</T>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {['revenge', 'mother-in-law', 'village'].map((r) => <Chip key={r} testID={`recent-${r}`} label={r} onPress={() => setQ(r)} />)}
      </View>

      {needle ? <SectionHead title={`${results.length} results for "${q.trim()}"`} /> : null}
      <View style={{ gap: 12 }}>
        {results.map((s) => (
          <ScalePressable key={s.id} testID={`result-${s.id}`} accessibilityRole="button" accessibilityLabel={s.title} onPress={() => router.push(`/series/${s.id}`)} style={styles.row}>
            <Image source={s.poster} style={styles.thumb} />
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="title" style={{ fontSize: 18 }} numberOfLines={2}>{s.title}</T>
              <T variant="caption">{s.episodes} episodes - {s.genres[0]}</T>
              <View style={{ alignSelf: 'flex-start' }}><Chip label="Free 1-10" tone="success" /></View>
            </View>
            <Icon name="chevron-right" size={22} color={colors.text3} />
          </ScalePressable>
        ))}
      </View>

      <SectionHead title="Browse genres" />
      <View style={styles.grid}>
        {GENRES.slice(0, 4).map((g) => (
          <ScalePressable key={g} testID={`browse-${g}`} accessibilityRole="button" accessibilityLabel={g} onPress={() => setQ(g)} containerStyle={{ width: '48%' }} style={styles.tile}>
            <Image source={GENRE_IMG[g]} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient colors={colors.photoFade} style={StyleSheet.absoluteFill} />
            <T style={styles.tileText}>{g}</T>
          </ScalePressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.input, paddingHorizontal: 12, minHeight: 48 },
  field: { flex: 1, fontFamily: font.medium, fontSize: 16, color: colors.text, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.card, padding: 10, ...shadow },
  thumb: { width: 72, height: 96, borderRadius: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { height: 104, borderRadius: radius.poster, overflow: 'hidden', justifyContent: 'flex-end', padding: 12 },
  tileText: { fontFamily: font.display, fontSize: 20, lineHeight: 26, color: colors.white, textTransform: 'uppercase' },
});
