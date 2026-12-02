import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { ScalePressable } from '../components/Pressable';
import { T } from '../components/Text';
import { img } from '../data/images';
import { useT } from '../i18n';
import { useApp, type Lang } from '../store';
import { colors, font, radius, fill } from '../theme/tokens';

const logo = require('../../assets/logo-mark.png');

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = useT();
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const go = () => router.replace('/home');

  return (
    <View style={{ flex: 1, backgroundColor: colors.text }} testID="welcome">
      <StatusBar style="light" />
      <Image source={img.welcomeHero} style={fill} resizeMode="cover" />
      <View style={[styles.top, { height: insets.top + 72 }]} />
      <LinearGradient colors={['rgba(12,13,31,0)', 'rgba(12,13,31,0.8)', '#0C0D1F']} locations={[0, 0.35, 0.7]} style={styles.bottomFade} />

      <View style={[styles.brand, { top: insets.top + 12 }]}>
        <Image source={logo} style={styles.logo} />
        <T style={styles.word}>KISSA</T>
        <View style={{ flex: 1 }} />
        <View style={styles.freeTag}>
          <Icon name="gift" size={16} color={colors.gold} />
          <T variant="caption" style={{ color: colors.white, fontFamily: font.semibold }}>10 episodes free</T>
        </View>
      </View>

      <View style={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <T variant="overline" style={{ color: colors.gold }}>Original vertical dramas</T>
        <T variant="display" style={{ color: colors.white, marginTop: 6 }}>{t('tagline')}</T>
        <T style={{ color: 'rgba(255,255,255,0.9)', marginTop: 8 }}>{t('welcomeSub')}</T>

        <View style={styles.seg} accessibilityRole="radiogroup">
          {(['en', 'hi'] as Lang[]).map((l) => {
            const on = lang === l;
            return (
              <ScalePressable key={l} testID={`lang-${l}`} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setLang(l)} containerStyle={{ flex: 1 }} style={[styles.segItem, on && { backgroundColor: colors.white }]}>
                <T variant="label" style={{ color: on ? colors.text : colors.white }}>{l === 'en' ? 'English' : 'हिंदी'}</T>
              </ScalePressable>
            );
          })}
        </View>

        <Button testID="start-watching" label={t('startWatching')} iconRight="play" onPress={go} style={{ marginTop: 16 }} />
        <ScalePressable testID="have-account" accessibilityRole="button" onPress={go} style={styles.link}>
          <T variant="label" style={{ color: 'rgba(255,255,255,0.9)' }}>{t('haveAccount')}</T>
        </ScalePressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Plain scrims: the first screen stays cheap to draw on software-rendered emulators.
  top: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: 'rgba(12,13,31,0.35)' },
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '72%' },
  brand: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 10 },
  word: { fontFamily: font.display, fontSize: 26, lineHeight: 32, color: colors.white, letterSpacing: 1 },
  freeTag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.bubble, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  content: { position: 'absolute', left: 20, right: 20, bottom: 0 },
  seg: { flexDirection: 'row', marginTop: 20, padding: 4, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  segItem: { minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
});
