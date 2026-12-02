import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, View } from 'react-native';
import { Coin, CoinPill } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { T } from '../../components/Text';
import { adUnlocksLeft, EPISODE_PRICE, FREE_EPISODES, VIP_PLANS } from '../../logic/ledger';
import { useApp } from '../../store';
import { colors, font, radius } from '../../theme/tokens';

type AdPhase = 'idle' | 'playing' | 'verifying';

/** Unlock options for a locked episode: coins, a rewarded ad (server-verified) or VIP. */
export function UnlockSheet({ seriesId, ep, visible, onClose, onUnlocked }: { seriesId: string; ep: number; visible: boolean; onClose: () => void; onUnlocked: () => void }) {
  const router = useRouter();
  const account = useApp((s) => s.account);
  const autoUnlock = useApp((s) => s.autoUnlock);
  const setAutoUnlock = useApp((s) => s.setAutoUnlock);
  const unlockCoins = useApp((s) => s.unlockCoins);
  const adFinished = useApp((s) => s.adFinished);
  const showToast = useApp((s) => s.showToast);
  const [ad, setAd] = useState<AdPhase>('idle');
  const [left, setLeft] = useState(5);
  const adsLeft = adUnlocksLeft(account, Date.now());
  const enough = account.coins >= EPISODE_PRICE;

  useEffect(() => {
    if (!visible) setAd('idle');
  }, [visible]);

  // Rewarded ad (AppLovin MAX in production): 5 s here, then the reward waits for the
  // network's signed server-to-server callback before the episode opens.
  useEffect(() => {
    if (ad !== 'playing') return;
    setLeft(5);
    const id = setInterval(() => setLeft((x) => x - 1), 1000);
    const done = setTimeout(() => setAd('verifying'), 5000);
    return () => { clearInterval(id); clearTimeout(done); };
  }, [ad]);
  useEffect(() => {
    if (ad !== 'verifying') return;
    const id = setTimeout(() => {
      const err = adFinished('unlock', seriesId, ep);
      setAd('idle');
      if (err) showToast(err === 'daily-limit' ? 'No more ad unlocks today' : 'Ad reward could not be verified');
      else onUnlocked();
    }, 900);
    return () => clearTimeout(id);
  }, [ad, adFinished, seriesId, ep, onUnlocked, showToast]);

  const payCoins = () => {
    if (!enough) {
      onClose();
      router.push('/coins');
      return;
    }
    if (!unlockCoins(seriesId, ep)) onUnlocked();
  };

  return (
    <Sheet visible={visible} onClose={onClose} testID="unlock-sheet">
      {ad !== 'idle' ? (
        <View style={styles.ad} testID="ad-playing">
          <T variant="overline" style={{ color: colors.gold }}>Sponsored</T>
          <T variant="hero" style={{ color: colors.white, marginTop: 8, textAlign: 'center' }}>{ad === 'playing' ? 'Your episode opens after this short ad' : 'Verifying reward'}</T>
          {ad === 'playing' ? <T style={styles.count}>{Math.max(left, 0)}</T> : <ActivityIndicator color={colors.gold} size="large" style={{ marginTop: 20 }} />}
          <T variant="caption" style={{ color: 'rgba(255,255,255,0.85)', marginTop: 12, textAlign: 'center' }}>Rewards are confirmed by the ad network's server callback</T>
        </View>
      ) : (
        <>
          <View style={styles.headRow}>
            <View style={styles.lock}><Icon name="lock" size={22} color={colors.text} /></View>
            <View style={{ flex: 1 }} />
            <View style={{ marginRight: 48 }}><CoinPill testID="unlock-balance" prefix="Balance" /></View>
          </View>
          <T variant="display" style={{ marginTop: 12 }}>Unlock episode {ep}</T>
          <T variant="caption" style={{ marginTop: 2 }}>You have watched all {FREE_EPISODES} free episodes</T>

          <View style={styles.option}>
            <Coin size={40} />
            <View style={{ flex: 1 }}>
              <T variant="label" style={{ fontSize: 17 }}>{EPISODE_PRICE} coins</T>
              <T variant="caption">{enough ? `Instant unlock - ${account.coins - EPISODE_PRICE} left after` : `You have ${account.coins}, get more coins`}</T>
            </View>
            <Button testID="unlock-coins" label={enough ? 'Unlock' : 'Get coins'} small onPress={payCoins} />
          </View>

          <View style={styles.option}>
            <View style={styles.adIcon}><Icon name="play" size={20} color={colors.accent} /></View>
            <View style={{ flex: 1 }}>
              <T variant="label" style={{ fontSize: 17 }}>Watch a short ad</T>
              <T variant="caption" style={{ color: colors.successText }}>Free - {Math.max(adsLeft, 0)} left today</T>
            </View>
            <Button testID="watch-ad" label="Watch ad" kind="secondary" small disabled={adsLeft <= 0} onPress={() => setAd('playing')} />
          </View>

          <View style={[styles.option, styles.vip]}>
            <View style={[styles.adIcon, { backgroundColor: colors.gold }]}><Icon name="award" size={20} color={colors.text} /></View>
            <View style={{ flex: 1 }}>
              <T variant="label" style={{ fontSize: 17 }}>Go VIP - every episode</T>
              <T variant="caption">from Rs {VIP_PLANS[0].price} / week</T>
            </View>
            <Button testID="join-vip" label="Join VIP" kind="gold" small onPress={() => { onClose(); router.push('/vip'); }} />
          </View>

          <View style={styles.auto}>
            <View style={{ flex: 1 }}>
              <T variant="label">Auto-unlock next episodes</T>
              <T variant="caption">Uses {EPISODE_PRICE} coins as you swipe</T>
            </View>
            <Switch testID="auto-unlock" value={autoUnlock} onValueChange={setAutoUnlock} trackColor={{ true: colors.accent, false: colors.border }} thumbColor={colors.white} />
          </View>
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  lock: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.card, borderWidth: 1.5, borderColor: colors.border, padding: 14, marginTop: 12 },
  vip: { backgroundColor: colors.goldTint, borderColor: colors.gold },
  adIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentTint, alignItems: 'center', justifyContent: 'center' },
  auto: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, minHeight: 48 },
  ad: { backgroundColor: colors.text, borderRadius: radius.card, padding: 24, alignItems: 'center', marginTop: 24, marginBottom: 8, minHeight: 300, justifyContent: 'center' },
  count: { fontFamily: font.display, fontSize: 56, lineHeight: 66, color: colors.gold, marginTop: 12 },
});
