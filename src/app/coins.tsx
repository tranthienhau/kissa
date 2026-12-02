import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Coin, CoinPill, HeroCard, RoundIcon } from '../components/Bits';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { ScalePressable } from '../components/Pressable';
import { Screen } from '../components/Screen';
import { T } from '../components/Text';
import { COIN_PACKS } from '../logic/ledger';
import { useApp } from '../store';
import { colors, font, radius, shadow } from '../theme/tokens';

const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;

export default function Coins() {
  const router = useRouter();
  const purchase = useApp((s) => s.purchase);
  const [pick, setPick] = useState('coins_500');
  const [busy, setBusy] = useState(false);
  const pack = COIN_PACKS.find((p) => p.id === pick)!;

  // Store billing (Google Play / App Store through RevenueCat); coins land when the webhook
  // receipt is applied by the server, simulated after a short confirm.
  const buy = () => {
    setBusy(true);
    setTimeout(() => {
      purchase(pack.id);
      setBusy(false);
      router.back();
    }, 1200);
  };

  return (
    <Screen
      testID="coin-store"
      header={
        <View style={styles.header}>
          <RoundIcon testID="coins-back" name="arrow-left" label="Back" onPress={() => router.back()} />
          <T variant="title" style={{ flex: 1 }}>Get coins</T>
          <CoinPill testID="coins-balance" />
        </View>
      }
      footer={<Button testID="buy-coins" label={`Buy ${pack.coins} coins - ${rs(pack.price)}`} icon="lock" busy={busy} onPress={buy} />}
    >
      <HeroCard>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <View style={styles.offer}><T variant="caption" style={{ color: colors.white, fontFamily: font.bold }}>LIMITED OFFER</T></View>
            <T variant="hero" style={{ color: colors.white, marginTop: 10 }}>First top-up bonus +50%</T>
            <T variant="caption" style={{ color: 'rgba(255,255,255,0.92)', marginTop: 4 }}>Extra coins on your first pack today</T>
          </View>
          <Coin size={64} />
        </View>
      </HeroCard>

      <T variant="title" style={{ marginTop: 24, marginBottom: 12 }}>Select a pack</T>
      <View style={styles.grid}>
        {COIN_PACKS.map((p) => {
          const on = p.id === pick;
          return (
            <ScalePressable key={p.id} testID={`pack-${p.coins}`} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setPick(p.id)} containerStyle={{ width: '48%' }} style={[styles.pack, on && styles.packOn]}>
              {p.tag ? <View style={styles.tag}><Chip label={p.tag} tone={p.tag === 'Popular' ? 'accent' : 'gold'} active={p.tag === 'Popular'} /></View> : null}
              <View style={{ flexDirection: 'row' }}><Coin size={26} /><View style={{ marginLeft: -10, marginTop: -6 }}><Coin size={26} /></View></View>
              <T style={styles.amount}>{p.coins.toLocaleString('en-IN')}</T>
              <T variant="caption">{p.bonus ? `+${p.bonus} bonus` : 'coins'}</T>
              <View style={[styles.price, on && { backgroundColor: colors.accent }]}>
                <T variant="label" style={{ color: on ? colors.white : colors.text }}>{rs(p.price)}</T>
              </View>
            </ScalePressable>
          );
        })}
      </View>
      <View style={styles.note}>
        <Icon name="shield" size={18} color={colors.text3} />
        <T variant="label" style={{ flex: 1, color: colors.text3, fontFamily: font.medium }}>Payments go through Google Play or the App Store. Coins never expire.</T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  offer: { alignSelf: 'flex-start', backgroundColor: 'rgba(12,13,31,0.35)', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  pack: { backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: 1.5, borderColor: colors.border, padding: 14, paddingTop: 20, alignItems: 'center', gap: 2, ...shadow },
  packOn: { borderColor: colors.accent, borderWidth: 2, backgroundColor: '#F7F8FF' },
  tag: { position: 'absolute', top: -14, alignSelf: 'center' },
  amount: { fontFamily: font.bold, fontSize: 22, lineHeight: 28, color: colors.text, marginTop: 6 },
  price: { marginTop: 10, alignSelf: 'stretch', alignItems: 'center', borderRadius: radius.pill, paddingVertical: 8, backgroundColor: colors.surfaceAlt },
  note: { flexDirection: 'row', gap: 8, marginTop: 20, alignItems: 'flex-start' },
});
