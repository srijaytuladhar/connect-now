import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { DemoLoginButtons } from '@/components/DemoLoginButtons';
import { FadeIn } from '@/components/FadeIn';
import { GradientPanel } from '@/components/GradientPanel';
import { Screen } from '@/components/Screen';
import { ThemeToggle } from '@/components/ThemeToggle';
import { radius, shadow, spacing, typography } from '@/constants/theme';

/** A decorative picture of a business card. */
function CardArt() {
  return (
    <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.sheet, styles.back]} />
      <View style={[styles.sheet, styles.middle]} />
      <View style={[styles.sheet, styles.front]}>
        <View style={styles.photo}>
          <Ionicons name="person" size={24} color="#4338CA" />
        </View>
        <View style={styles.lines}>
          <View style={[styles.line, { width: '80%', backgroundColor: '#2A2D55' }]} />
          <View style={[styles.line, { width: '55%' }]} />
          <View style={[styles.line, { width: '68%' }]} />
        </View>
        <Ionicons name="qr-code" size={40} color="#161A36" />
      </View>
    </View>
  );
}

export default function WelcomeScreen() {
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <FadeIn>
        <GradientPanel style={styles.hero}>
          <View style={styles.toggle}>
            <ThemeToggle onGradient />
          </View>
          <CardArt />
          <Text accessibilityRole="header" style={styles.heading}>
            Profile Share
          </Text>
          <Text style={styles.tagline}>Your business card, one scan away.</Text>
        </GradientPanel>
      </FadeIn>
      <FadeIn delay={90} style={styles.group}>
        <Button title="Create account" onPress={() => router.push('/signup')} />
        <Button title="Log in" variant="secondary" onPress={() => router.push('/login')} />
      </FadeIn>
      <FadeIn delay={180}>
        <DemoLoginButtons />
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl + spacing.lg,
    paddingBottom: spacing.xl,
    borderRadius: radius.lg,
    boxShadow: shadow.raised,
  },
  toggle: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  art: { width: 240, height: 140, marginBottom: spacing.md },
  sheet: { position: 'absolute', width: 240, height: 130, borderRadius: radius.md },
  back: { backgroundColor: 'rgba(255, 255, 255, 0.18)', transform: [{ rotate: '-10deg' }] },
  middle: { backgroundColor: 'rgba(255, 255, 255, 0.30)', transform: [{ rotate: '-4deg' }] },
  front: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '3deg' }],
    boxShadow: shadow.card,
  },
  photo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECEDFF',
  },
  lines: { flex: 1, gap: 8 },
  line: { height: 7, borderRadius: 4, backgroundColor: '#C9CCE4' },
  heading: { ...typography.display, color: '#FFFFFF', textAlign: 'center' },
  tagline: { ...typography.body, color: '#FFFFFF', opacity: 0.92, textAlign: 'center' },
  group: { gap: spacing.sm },
});
