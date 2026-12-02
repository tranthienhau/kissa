import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CoinPill } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { ScalePressable } from '../../components/Pressable';
import { T } from '../../components/Text';
import { seriesById } from '../../data/catalog';
import { EpisodePage } from '../../features/player/EpisodePage';
import { EpisodesSheet } from '../../features/player/EpisodesSheet';
import { UnlockSheet } from '../../features/player/UnlockSheet';
import { canWatch } from '../../logic/ledger';
import { useApp } from '../../store';
import { colors, font, radius } from '../../theme/tokens';

export default function Watch() {
  const { id, ep: epParam } = useLocalSearchParams<{ id: string; ep?: string }>();
  const s = seriesById(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useApp((st) => st.account);
  const saved = useApp((st) => st.saved.includes(s.id));
  const liked = useApp((st) => st.liked);
  const toggleSave = useApp((st) => st.toggleSave);
  const toggleLike = useApp((st) => st.toggleLike);
  const watch = useApp((st) => st.watch);
  const showToast = useApp((st) => st.showToast);
  const unlockCoins = useApp((st) => st.unlockCoins);
  const autoUnlock = useApp((st) => st.autoUnlock);

  const start = Math.min(Math.max(Number(epParam ?? 1) || 1, 1), s.episodes);
  const [ep, setEp] = useState(start);
  const [height, setHeight] = useState(0);
  const [episodesOpen, setEpisodesOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const list = useRef<FlatList<number>>(null);
  const isOpen = useCallback((n: number) => canWatch(account, s.id, n, Date.now()), [account, s.id]);
  const open = isOpen(ep);

  // Landing on a locked episode: auto-unlock with coins when the setting is on, else offer options.
  useEffect(() => {
    watch(s.id, ep);
    if (open) return;
    if (autoUnlock && !unlockCoins(s.id, ep)) return;
    const t = setTimeout(() => setUnlockOpen(true), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ep]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!height) return;
    const n = Math.round(e.nativeEvent.contentOffset.y / height) + 1;
    if (n !== ep) setEp(n);
  };
  const goTo = (n: number) => {
    setEpisodesOpen(false);
    list.current?.scrollToOffset({ offset: (n - 1) * height, animated: false });
    setEp(n);
  };
  const next = useCallback(() => {
    if (ep < s.episodes) list.current?.scrollToOffset({ offset: ep * height, animated: true });
  }, [ep, height, s.episodes]);
  const likeKey = `${s.id}:${ep}`;
  const likes = 24100 + (liked[likeKey] ? 1 : 0) - ep * 137;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} testID="player" onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <StatusBar style="light" />
      {height > 0 ? (
        <FlatList
          ref={list}
          data={Array.from({ length: s.episodes }, (_, i) => i + 1)}
          keyExtractor={(n) => String(n)}
          renderItem={({ item }) => (
            <EpisodePage s={s} ep={item} height={height} active={item === ep} open={isOpen(item)} onEnd={next} onUnlock={() => setUnlockOpen(true)} bottomInset={insets.bottom} />
          )}
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          initialScrollIndex={start - 1}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          decelerationRate="fast"
        />
      ) : null}

      <View style={[styles.top, { top: insets.top + 8 }]} pointerEvents="box-none">
        <ScalePressable testID="player-back" accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.bubbleBtn}>
          <Icon name="chevron-left" size={24} color={colors.white} />
        </ScalePressable>
        <View style={{ flex: 1 }}>
          <T numberOfLines={1} style={styles.title}>{s.title}</T>
          <T variant="caption" style={{ color: 'rgba(255,255,255,0.9)' }} testID="ep-indicator">EP {ep} / {s.episodes}</T>
        </View>
        <CoinPill testID="player-coins" onDark />
      </View>

      <View style={[styles.rail, { bottom: insets.bottom + 150 }]} pointerEvents="box-none">
        <RailBtn testID="like" icon="heart" label={likes > 999 ? `${(likes / 1000).toFixed(1)}K` : String(likes)} active={!!liked[likeKey]} onPress={() => toggleLike(s.id, ep)} />
        <RailBtn testID="save" icon="bookmark" label={saved ? 'Saved' : 'Save'} active={saved} onPress={() => { toggleSave(s.id); showToast(saved ? 'Removed from My List' : 'Saved to My List'); }} />
        <RailBtn testID="share" icon="share-2" label="Share" onPress={() => showToast('Link copied - share it on WhatsApp')} />
        <RailBtn testID="open-episodes" icon="list" label="Episodes" onPress={() => setEpisodesOpen(true)} />
      </View>

      <EpisodesSheet s={s} current={ep} visible={episodesOpen} onClose={() => setEpisodesOpen(false)} onPick={goTo} isOpen={isOpen} />
      <UnlockSheet seriesId={s.id} ep={ep} visible={unlockOpen} onClose={() => setUnlockOpen(false)} onUnlocked={() => setUnlockOpen(false)} />
    </View>
  );
}

function RailBtn({ icon, label, onPress, testID, active }: { icon: 'heart' | 'bookmark' | 'share-2' | 'list'; label: string; onPress: () => void; testID: string; active?: boolean }) {
  return (
    <ScalePressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ alignItems: 'center', gap: 4 }}>
      <View style={[styles.railCircle, active && { backgroundColor: icon === 'heart' ? colors.danger : colors.accent }]}>
        <Icon name={icon} size={24} color={colors.white} />
      </View>
      <T variant="caption" style={{ color: colors.white, fontFamily: font.semibold }}>{label}</T>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bubbleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.bubble, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: font.display, fontSize: 18, lineHeight: 24, color: colors.white, textTransform: 'uppercase' },
  rail: { position: 'absolute', right: 14, gap: 16, alignItems: 'center' },
  railCircle: { width: 52, height: 52, borderRadius: radius.pill, backgroundColor: colors.bubble, alignItems: 'center', justifyContent: 'center' },
});
