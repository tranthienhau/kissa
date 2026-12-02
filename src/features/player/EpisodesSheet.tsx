import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { ScalePressable } from '../../components/Pressable';
import { Sheet } from '../../components/Sheet';
import { T } from '../../components/Text';
import type { Series } from '../../data/catalog';
import { FREE_EPISODES } from '../../logic/ledger';
import { colors, font, radius } from '../../theme/tokens';

/** Episode grid: free, now playing, unlocked and locked tiles, 30 per range tab. */
export function EpisodesSheet({ s, current, visible, onClose, onPick, isOpen }: { s: Series; current: number; visible: boolean; onClose: () => void; onPick: (ep: number) => void; isOpen: (ep: number) => boolean }) {
  const [range, setRange] = useState(current > 30 ? 1 : 0);
  const ranges = Math.ceil(s.episodes / 30);
  const eps = Array.from({ length: Math.min(30, s.episodes - range * 30) }, (_, i) => range * 30 + i + 1);
  return (
    <Sheet visible={visible} onClose={onClose} testID="episodes-sheet">
      <T variant="hero" numberOfLines={1} style={{ paddingRight: 48 }}>{s.title}</T>
      <T variant="caption" style={{ marginTop: 2 }}>{s.episodes} episodes - EP 1 to {FREE_EPISODES} free</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
        {Array.from({ length: ranges }, (_, r) => (
          <Chip key={r} testID={`range-${r}`} label={`${r * 30 + 1}-${Math.min(s.episodes, r * 30 + 30)}`} active={range === r} onPress={() => setRange(r)} />
        ))}
      </View>
      <View style={styles.legend}>
        <Legend box={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }} label="Free / unlocked" />
        <Legend box={{ backgroundColor: colors.accent }} label="Playing" />
        <Legend box={{ backgroundColor: colors.surfaceAlt }} icon label="Locked" />
      </View>
      <View style={styles.grid}>
        {eps.map((ep) => {
          const playing = ep === current;
          const open = isOpen(ep);
          return (
            <ScalePressable key={ep} testID={`ep-tile-${ep}`} accessibilityRole="button" accessibilityLabel={`Episode ${ep}${open ? '' : ', locked'}`} onPress={() => onPick(ep)} containerStyle={styles.cell} style={[styles.tile, playing ? styles.playing : open ? styles.open : styles.lockedTile]}>
              <T variant="label" style={{ fontSize: 17, color: playing ? colors.white : open ? colors.text : colors.text3, fontFamily: font.bold }}>{ep}</T>
              {open ? (
                ep <= FREE_EPISODES && !playing ? <T style={styles.free} maxFontSizeMultiplier={1}>FREE</T> : null
              ) : (
                <Icon name="lock" size={12} color={colors.goldStrong} />
              )}
            </ScalePressable>
          );
        })}
      </View>
    </Sheet>
  );
}

function Legend({ box, label, icon }: { box: object; label: string; icon?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={[{ width: 16, height: 16, borderRadius: 5, alignItems: 'center', justifyContent: 'center' }, box]}>{icon ? <Icon name="lock" size={9} color={colors.goldStrong} /> : null}</View>
      <T variant="caption">{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', gap: 14, marginTop: 14, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, marginHorizontal: -4 },
  cell: { width: '16.66%', padding: 4 },
  tile: { aspectRatio: 1, borderRadius: radius.input, alignItems: 'center', justifyContent: 'center', gap: 1 },
  open: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  playing: { backgroundColor: colors.accent },
  lockedTile: { backgroundColor: colors.surfaceAlt },
  free: { fontFamily: font.bold, fontSize: 12, lineHeight: 14, color: colors.successText },
});
