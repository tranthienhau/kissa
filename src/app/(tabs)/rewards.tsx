import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chip, CoinPill, HeroCard, Progress } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
import { T } from '../../components/Text';
import { AD_COIN_REWARD, AD_COIN_VIEWS_PER_DAY, adCoinViewsLeft, CHECKIN_REWARDS, nextCheckinReward } from '../../logic/ledger';
import { useApp } from '../../store';
import { colors, font, space } from '../../theme/tokens';

const TASKS: { id: string; icon: IconName; title: string; sub: string; coins: number }[] = [
  { id: 'alerts', icon: 'bell', title: 'Turn on notifications', sub: 'Know when a new episode drops', coins: 20 },
  { id: 'watch3', icon: 'play-circle', title: 'Watch 3 episodes today', sub: '2 of 3 watched', coins: 15 },
  { id: 'share', icon: 'share-2', title: 'Share a series with a friend', sub: 'Earn when they watch EP 1', coins: 10 },
];

export default function Rewards() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useApp((s) => s.account);
  const checkIn = useApp((s) => s.checkIn);
  const adFinished = useApp((s) => s.adFinished);
  const showToast = useApp((s) => s.showToast);
  const [adBusy, setAdBusy] = useState(false);
  const now = Date.now();
  const next = nextCheckinReward(account, now);
  const day = next.done ? account.checkinStreak : next.day;
  const left = adCoinViewsLeft(account, now);
  const watched = AD_COIN_VIEWS_PER_DAY - left;

  useEffect(() => {
    if (!adBusy) return;
    const t = setTimeout(() => {
      const err = adFinished('coins');
      if (err) showToast('No more rewarded ads today');
      setAdBusy(false);
    }, 2500);
    return () => clearTimeout(t);
  }, [adBusy, adFinished, showToast]);

  return (
    <ScrollView testID="rewards" style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: space.edge, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <T variant="display">Rewards</T>
        <CoinPill />
      </View>

      <HeroCard style={{ marginTop: 12 }}>
        <T variant="overline" style={{ color: colors.gold }}>Daily streak</T>
        <T variant="display" style={{ color: colors.white, marginTop: 4 }}>Day {Math.max(day, 1)} streak</T>
        <T variant="caption" style={{ color: 'rgba(255,255,255,0.92)' }}>Check in every day, the coins grow up to 40 on day 7.</T>
        <View style={styles.days}>
          {CHECKIN_REWARDS.map((c, i) => {
            const n = i + 1;
            const done = next.done ? n <= account.checkinStreak : n < next.day;
            const today = !next.done && n === next.day;
            return (
              <View key={n} style={{ alignItems: 'center', gap: 4 }}>
                <View style={[styles.dayDot, done && styles.dayDone, today && styles.dayToday]}>
                  {done ? <Icon name="check" size={16} color={colors.accent} /> : <T style={[styles.dayNum, today && { color: colors.text }]}>{n}</T>}
                </View>
                <T variant="caption" style={{ color: colors.white, fontFamily: today ? font.bold : font.medium }}>+{c}</T>
              </View>
            );
          })}
        </View>
        <Button testID="check-in" label={next.done ? 'Checked in - come back tomorrow' : `Check in +${next.coins}`} kind="gold" icon="calendar" disabled={next.done} onPress={checkIn} style={{ marginTop: 16 }} />
      </HeroCard>

      <Card style={{ marginTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.iconCircle}><Icon name="film" size={20} color={colors.accent} /></View>
          <View style={{ flex: 1 }}>
            <T variant="title" style={{ fontSize: 18 }}>Watch ads, earn coins</T>
            <T variant="caption">A 30 s sponsor video, +{AD_COIN_REWARD} coins each</T>
            <View style={{ alignSelf: 'flex-start', marginTop: 6 }}><Chip label={`${watched} of ${AD_COIN_VIEWS_PER_DAY} today`} /></View>
          </View>
        </View>
        <View style={{ marginTop: 12 }}><Progress pct={watched / AD_COIN_VIEWS_PER_DAY} height={6} /></View>
        {adBusy ? (
          <View style={styles.adBusy}><ActivityIndicator color={colors.accent} /><T variant="label">Ad playing, reward is verified by the server</T></View>
        ) : (
          <Button testID="ad-coins" label={`Watch ad +${AD_COIN_REWARD}`} kind="secondary" icon="play" disabled={left <= 0} onPress={() => setAdBusy(true)} style={{ marginTop: 14 }} />
        )}
      </Card>

      <T variant="title" style={{ marginTop: 24, marginBottom: 12 }}>Daily tasks</T>
      <View style={{ gap: 10 }}>
        {TASKS.map((t) => (
          <Card key={t.id} style={styles.task}>
            <View style={styles.iconCircle}><Icon name={t.icon} size={20} color={colors.accent} /></View>
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="label">{t.title}</T>
              <T variant="caption">{t.sub}</T>
              <View style={{ alignSelf: 'flex-start' }}><Chip label={`+${t.coins} coins`} tone="gold" /></View>
            </View>
            <Button testID={`task-${t.id}`} label={t.id === 'watch3' ? 'Play' : 'Go'} small kind="secondary" onPress={() => (t.id === 'watch3' ? router.push('/watch/bride?ep=1') : showToast('Task started'))} />
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  dayDot: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: colors.white },
  dayToday: { backgroundColor: colors.gold },
  dayNum: { fontFamily: font.bold, fontSize: 15, color: colors.white },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accentTint, alignItems: 'center', justifyContent: 'center' },
  adBusy: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, minHeight: 52, justifyContent: 'center' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
});
