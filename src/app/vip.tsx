import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chip, RoundIcon } from '../components/Bits';
import { Button } from '../components/Button';
import { Icon, type IconName } from '../components/Icon';
import { ScalePressable } from '../components/Pressable';
import { T } from '../components/Text';
import { img } from '../data/images';
import { isVip, VIP_PLANS } from '../logic/ledger';
import { useApp } from '../store';
import { colors, font, radius } from '../theme/tokens';

const PERKS: [IconName, string][] = [
  ['play-circle', 'All episodes of every series'],
  ['slash', 'No ads'],
  ['clock', 'New series 24 hours early'],
  ['monitor', 'HD playback'],
];

export default function Vip() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const purchase = useApp((s) => s.purchase);
  const account = useApp((s) => s.account);
  const showToast = useApp((s) => s.showToast);
  const [pick, setPick] = useState<string>('vip_monthly');
  const [busy, setBusy] = useState(false);
  const member = isVip(account, Date.now());

  const start = () => {
    setBusy(true);
    setTimeout(() => {
      purchase(pick);
      setBusy(false);
      router.back();
    }, 1200);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} testID="vip">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={img.coupleRooftop} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <LinearGradient colors={['rgba(12,13,31,0.35)', 'rgba(12,13,31,0.2)', 'rgba(12,13,31,0.95)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 20 }}>
            <RoundIcon testID="vip-close" name="x" label="Close" dark onPress={() => router.back()} />
          </View>
          <View style={styles.heroBody}>
            <View style={styles.crown}><Icon name="award" size={26} color={colors.text} /></View>
            <T variant="display" style={{ color: colors.white, marginTop: 10 }}>Kissa VIP</T>
            <T style={{ color: 'rgba(255,255,255,0.92)' }}>{member ? 'You are a VIP member' : 'Every episode unlocked. No ads.'}</T>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <Card style={{ marginTop: -20, gap: 14 }}>
            {PERKS.map(([icon, label]) => (
              <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={styles.perk}><Icon name={icon} size={18} color={colors.accent} /></View>
                <T>{label}</T>
              </View>
            ))}
          </Card>

          <T variant="title" style={{ marginTop: 24, marginBottom: 12 }}>Choose your plan</T>
          <View style={{ gap: 12 }}>
            {VIP_PLANS.map((p) => {
              const on = p.id === pick;
              return (
                <ScalePressable key={p.id} testID={`plan-${p.id}`} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setPick(p.id)} style={[styles.plan, on && styles.planOn]}>
                  <View style={[styles.radio, on && { borderColor: colors.accent }]}>{on ? <View style={styles.dot} /> : null}</View>
                  <View style={{ flex: 1 }}>
                    <T variant="label" style={{ fontSize: 17 }}>{p.label}</T>
                    {p.save ? <View style={{ alignSelf: 'flex-start', marginTop: 4 }}><Chip label={p.save} active /></View> : null}
                  </View>
                  <T variant="title" style={{ fontSize: 18 }}>Rs {p.price.toLocaleString('en-IN')}</T>
                  <T variant="caption"> / {p.per}</T>
                </ScalePressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button testID="start-vip" label={member ? 'Extend VIP' : 'Start VIP'} kind="gold" icon="award" busy={busy} onPress={start} />
        <T variant="label" style={styles.legal}>
          Renews automatically. Cancel anytime in store settings.{' '}
          <T variant="label" style={{ color: colors.accent, textDecorationLine: 'underline' }} onPress={() => showToast('Purchases restored')}>Restore purchase</T>
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 320, justifyContent: 'flex-end', backgroundColor: colors.text, overflow: 'hidden' },
  heroBody: { padding: 20, paddingBottom: 36 },
  crown: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  perk: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.accentTint, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: 1.5, borderColor: colors.border, padding: 16, minHeight: 64 },
  planOn: { borderColor: colors.accent, borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  legal: { color: colors.text3, textAlign: 'center', marginTop: 8, fontFamily: font.medium },
});
