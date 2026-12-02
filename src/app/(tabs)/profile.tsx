import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chip, Coin, HeroCard } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
import { ScalePressable } from '../../components/Pressable';
import { T } from '../../components/Text';
import { img } from '../../data/images';
import { isVip } from '../../logic/ledger';
import { useApp } from '../../store';
import { colors, font, space } from '../../theme/tokens';

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const st = useApp();
  const vip = isVip(st.account, Date.now());
  const vipDate = st.account.vipUntil ? new Date(st.account.vipUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';

  return (
    <ScrollView testID="profile" style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: space.edge, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <T variant="display">Profile</T>
      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Image source={img.avatar} style={styles.avatar} />
          <View style={{ flex: 1, gap: 4 }}>
            <T variant="title">Sunita Sharma</T>
            <View style={{ alignSelf: 'flex-start' }}><Chip label="Guest account" active /></View>
          </View>
        </View>
        <Button testID="sign-in-phone" label="Sign in with phone" icon="smartphone" kind="secondary" small onPress={() => st.showToast('OTP sign-in comes with Supabase Auth')} style={{ marginTop: 14 }} />
      </Card>

      <HeroCard style={{ marginTop: 16 }}>
        <T variant="caption" style={{ color: 'rgba(255,255,255,0.92)' }}>Coin balance</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <Coin size={28} />
          <T variant="display" style={{ color: colors.white, flex: 1 }} testID="profile-coins">{st.account.coins} coins</T>
          <Button testID="top-up" label="Top up" icon="plus" kind="onDark" small onPress={() => router.push('/coins')} />
        </View>
        <View style={styles.divider} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.crown}><Icon name="award" size={18} color={colors.text} /></View>
          <View style={{ flex: 1 }}>
            <T variant="label" style={{ color: colors.white }}>{vip ? 'VIP member' : 'VIP: not a member'}</T>
            <T variant="caption" style={{ color: 'rgba(255,255,255,0.9)' }}>{vip ? `Renews ${vipDate}` : 'All episodes, no ads'}</T>
          </View>
          {vip ? null : <Button testID="profile-vip" label="Join VIP" kind="gold" small onPress={() => router.push('/vip')} />}
        </View>
      </HeroCard>

      <T variant="overline" style={{ marginTop: 24, marginBottom: 8 }}>Reading comfort</T>
      <Card style={{ paddingVertical: 4 }}>
        <Row icon="globe" label="Language" value={st.lang === 'en' ? 'English' : 'हिंदी'} testID="row-language" onPress={() => st.setLang(st.lang === 'en' ? 'hi' : 'en')} />
        <Row icon="type" label="Large text" sub="Bigger captions and titles" toggle={st.largeText} onToggle={st.setLargeText} testID="row-large-text" />
        <Row icon="bell" label="New episode alerts" toggle={st.alerts} onToggle={st.setAlerts} testID="row-alerts" last />
      </Card>

      <T variant="overline" style={{ marginTop: 24, marginBottom: 8 }}>Account and support</T>
      <Card style={{ paddingVertical: 4 }}>
        <Row icon="file-text" label="Purchase history" value={`${st.account.txs.length}`} testID="row-history" onPress={() => st.showToast(st.account.txs[0] ? `Last: ${st.account.txs[0].note}` : 'No purchases yet')} />
        <Row icon="refresh-cw" label="Restore purchases" testID="row-restore" onPress={() => st.showToast('Purchases restored')} />
        <Row icon="help-circle" label="Help and feedback" testID="row-help" onPress={() => st.showToast('We reply within a day')} last />
      </Card>
      <T variant="caption" style={{ textAlign: 'center', marginTop: 20, color: colors.text3 }}>Kissa 1.0.0</T>
    </ScrollView>
  );
}

function Row({ icon, label, sub, value, toggle, onToggle, onPress, testID, last }: { icon: IconName; label: string; sub?: string; value?: string; toggle?: boolean; onToggle?: (v: boolean) => void; onPress?: () => void; testID: string; last?: boolean }) {
  const body = (
    <View style={[styles.row, !last && styles.rowLine]}>
      <Icon name={icon} size={22} color={colors.text2} />
      <View style={{ flex: 1 }}>
        <T variant="label" style={{ fontFamily: font.semibold, fontSize: 16 }}>{label}</T>
        {sub ? <T variant="caption">{sub}</T> : null}
      </View>
      {onToggle ? (
        <Switch testID={`${testID}-switch`} value={!!toggle} onValueChange={onToggle} trackColor={{ true: colors.accent, false: colors.border }} thumbColor={colors.white} />
      ) : (
        <>
          {value ? <T variant="label" style={{ color: colors.text3 }}>{value}</T> : null}
          <Icon name="chevron-right" size={20} color={colors.text3} />
        </>
      )}
    </View>
  );
  return onPress ? <ScalePressable testID={testID} accessibilityRole="button" onPress={onPress}>{body}</ScalePressable> : body;
}

const styles = StyleSheet.create({
  avatar: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: colors.accentTint },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.22)', marginVertical: 14 },
  crown: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 8 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.border },
});
