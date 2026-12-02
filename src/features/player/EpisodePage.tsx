import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Progress } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { T } from '../../components/Text';
import { caption, duration, fmtTime, frame, type Series } from '../../data/catalog';
import { colors, font, radius, fill } from '../../theme/tokens';

/**
 * One full-screen episode page. The POC shows the episode's still frame with a running clock;
 * the production player is Mux signed playback (HLS, adaptive bitrate) in the same slot.
 */
export function EpisodePage({ s, ep, height, active, open, onEnd, onUnlock, bottomInset }: { s: Series; ep: number; height: number; active: boolean; open: boolean; onEnd: () => void; onUnlock: () => void; bottomInset: number }) {
  const total = duration(ep);
  const [t, setT] = useState(0);
  const playing = active && open;

  useEffect(() => {
    if (!playing) return;
    setT(0);
    const id = setInterval(() => setT((x) => (x + 1 >= total ? total : x + 1)), 1000);
    return () => clearInterval(id);
  }, [playing, total]);
  useEffect(() => {
    if (playing && t >= total) onEnd();
  }, [playing, t, total, onEnd]);

  return (
    <View style={{ height, backgroundColor: '#000' }} testID={`ep-page-${ep}`}>
      <Image source={frame(s, ep)} style={fill} resizeMode="cover" />
      {open ? null : <View style={[fill, { backgroundColor: 'rgba(12,13,31,0.72)' }]} />}
      <LinearGradient colors={['rgba(12,13,31,0.7)', 'rgba(12,13,31,0)']} style={[styles.fade, { top: 0, height: 180 }]} />
      <LinearGradient colors={['rgba(12,13,31,0)', 'rgba(12,13,31,0.6)', 'rgba(12,13,31,0.92)']} style={[styles.fade, { bottom: 0, height: 320 }]} />

      {open ? (
        <View style={[styles.bottom, { paddingBottom: bottomInset + 12 }]}>
          <View style={styles.caption}>
            <T variant="overline" style={{ color: colors.gold }}>Episode {ep}</T>
            <T style={{ color: colors.white, fontFamily: font.medium, marginTop: 2 }}>{caption(s, ep)}</T>
          </View>
          <Progress pct={t / total} track="rgba(255,255,255,0.28)" height={4} />
          <View style={styles.timeRow}>
            <T variant="caption" style={{ color: 'rgba(255,255,255,0.9)' }}>{fmtTime(t)}</T>
            <T variant="caption" style={{ color: 'rgba(255,255,255,0.9)' }}>{fmtTime(total)}</T>
          </View>
          {ep < s.episodes ? (
            <View style={styles.hint}>
              <Icon name="chevron-up" size={16} color="rgba(255,255,255,0.85)" />
              <T variant="caption" style={{ color: 'rgba(255,255,255,0.9)' }}>Swipe up for EP {ep + 1}</T>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={styles.locked} testID={`locked-${ep}`}>
          <View style={styles.lockCircle}><Icon name="lock" size={30} color={colors.text} /></View>
          <T variant="hero" style={{ color: colors.white, marginTop: 14 }}>Episode {ep} is locked</T>
          <T style={{ color: 'rgba(255,255,255,0.9)', marginTop: 4, textAlign: 'center' }}>Unlock it with coins, a short ad or VIP</T>
          <Button testID={`open-unlock-${ep}`} label="Unlock episode" icon="unlock" kind="gold" onPress={onUnlock} style={{ marginTop: 18 }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0 },
  bottom: { position: 'absolute', left: 20, right: 84, bottom: 0 },
  caption: { backgroundColor: colors.bubble, borderRadius: radius.control, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  locked: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  lockCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
});
