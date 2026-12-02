import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, CoinPill, Progress, RoundIcon, SectionHead } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Poster } from '../../components/Poster';
import { ScalePressable } from '../../components/Pressable';
import { T } from '../../components/Text';
import { GENRES, SERIES, seriesById, type Genre } from '../../data/catalog';
import { img } from '../../data/images';
import { useT } from '../../i18n';
import { useApp } from '../../store';
import { colors, font, radius, shadow, space } from '../../theme/tokens';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = useT();
  const lang = useApp((s) => s.lang);
  const progress = useApp((s) => s.progress);
  const history = useApp((s) => s.history);
  const [genre, setGenre] = useState<Genre | 'All'>('All');
  const featured = seriesById('bride');
  const list = SERIES.filter((s) => genre === 'All' || s.genres.includes(genre));
  const continuing = history.map(seriesById).filter((s) => progress[s.id] && progress[s.id].pct < 1).slice(0, 3);
  const title = (id: string) => (lang === 'hi' ? seriesById(id).titleHi : seriesById(id).title);

  return (
    <ScrollView testID="home" style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <T style={styles.word}>KISSA</T>
        <View style={{ flex: 1 }} />
        <RoundIcon testID="open-search" name="search" label="Search" onPress={() => router.push('/search')} />
        <CoinPill />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(['All', ...GENRES] as const).map((g) => (
          <Chip key={g} testID={`genre-${g}`} label={g === 'All' ? t('all') : g} active={genre === g} onPress={() => setGenre(g)} />
        ))}
      </ScrollView>

      <View style={styles.edge}>
        <ScalePressable testID="featured" accessibilityRole="button" accessibilityLabel={featured.title} onPress={() => router.push(`/series/${featured.id}`)} style={styles.hero}>
          <Image source={img.heroWedding} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <LinearGradient colors={['rgba(12,13,31,0)', 'rgba(12,13,31,0.92)']} locations={[0.15, 0.85]} style={StyleSheet.absoluteFill} />
          <View style={styles.heroBody}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Chip label="NEW" tone="gold" />
              <T variant="caption" style={{ color: colors.white }}>{featured.episodes} {t('episodes')}</T>
            </View>
            <T variant="hero" style={{ color: colors.white, marginTop: 8 }}>{title(featured.id)}</T>
            <T variant="caption" numberOfLines={1} style={{ color: 'rgba(255,255,255,0.92)', marginTop: 2 }}>An abandoned bride returns to take it all back.</T>
            <Button testID="play-featured" label={`${t('playEp')} 1`} icon="play" small onPress={() => router.push(`/watch/${featured.id}?ep=1`)} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
          </View>
        </ScalePressable>
      </View>

      {continuing.length ? (
        <>
          <View style={styles.edge}><SectionHead title={t('continueWatching')} /></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.edge, gap: 12 }}>
            {continuing.map((s) => {
              const p = progress[s.id];
              return (
                <ScalePressable key={s.id} testID={`continue-${s.id}`} accessibilityRole="button" accessibilityLabel={`Continue ${s.title} episode ${p.ep}`} onPress={() => router.push(`/watch/${s.id}?ep=${p.ep}`)} style={styles.cont}>
                  <Image source={s.poster} style={styles.contImg} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T variant="label" numberOfLines={1}>{title(s.id)}</T>
                    <T variant="caption">EP {p.ep} of {s.episodes}</T>
                    <Progress pct={(p.ep - 1 + p.pct) / s.episodes} />
                  </View>
                </ScalePressable>
              );
            })}
          </ScrollView>
        </>
      ) : null}

      <View style={styles.edge}><SectionHead title={t('trending')} /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.edge, gap: 12 }}>
        {list.map((s, i) => (
          <Poster key={s.id} testID={`trend-${s.id}`} s={s} width={128} rank={i + 1} onPress={() => router.push(`/series/${s.id}`)} />
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.edge },
  word: { fontFamily: font.display, fontSize: 30, lineHeight: 38, color: colors.accent, letterSpacing: 1 },
  chips: { gap: 8, paddingHorizontal: space.edge, paddingVertical: 14 },
  edge: { paddingHorizontal: space.edge },
  hero: { height: 236, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.text, ...shadow },
  heroBody: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  cont: { width: 272, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.card, padding: 10, ...shadow },
  contImg: { width: 64, height: 84, borderRadius: 10 },
});
