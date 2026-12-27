import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircleQr } from '@/components/CircleQr';
import { FadeIn } from '@/components/FadeIn';
import { StateView } from '@/components/StateView';
import { gradientFor, MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { goBack } from '@/lib/navigation';
import { createQrArt } from '@/lib/qrArt';
import { encodeQrPayload } from '@/lib/sharePayload';
import { useCurrentProfile } from '@/store/profileStore';

export default function MyQrScreen() {
  const { width, height } = useWindowDimensions();
  const profile = useCurrentProfile();
  const encoded = profile ? encodeQrPayload(profile) : null;
  const data = encoded && encoded.size !== 'too-large' ? encoded.data : null;
  const art = useMemo(() => {
    try {
      return data ? createQrArt(data) : null;
    } catch {
      return null;
    }
  }, [data]);

  if (!profile || !encoded) return <StateView loading title="Loading your profile…" />;

  if (!art) {
    return (
      <StateView
        isError
        title={data ? 'Could not create the QR code' : 'Profile too large for a QR code'}
        message="Shorten your address or remove older education and work entries, then try again."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  // As wide as possible, because a bigger code is easier to scan.
  const diameter = Math.min(width - 28, height * 0.6, 440);
  const halo = diameter + 16;

  return (
    <LinearGradient
      colors={gradientFor(profile.fullName)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.fill}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={goBack}
          style={styles.close}
        >
          <Ionicons name="close" size={26} color="#FFFFFF" />
        </Pressable>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.who}>
            <Text accessibilityRole="header" style={styles.name}>
              {profile.fullName}
            </Text>
            <Text style={styles.headline}>{profile.title}</Text>
          </View>
          <FadeIn delay={60}>
            <View style={[styles.halo, { width: halo, height: halo, borderRadius: halo / 2 }]}>
              <CircleQr art={art} name={profile.fullName} diameter={diameter} />
            </View>
          </FadeIn>
          <View style={styles.hint}>
            <Ionicons name="scan" size={18} color="#FFFFFF" />
            <Text style={styles.hintText}>Scan with this app, or any phone camera</Text>
          </View>
          {encoded.complete ? null : (
            <Text style={styles.warning}>
              Your education and work history do not fit in the code, so only your contact details
              are in it.
            </Text>
          )}
          {encoded.size === 'large' ? (
            <Text accessibilityRole="alert" style={styles.warning}>
              Your profile is large, so this code may be hard to scan. Turn up the screen
              brightness, or remove older entries.
            </Text>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const glass = 'rgba(255, 255, 255, 0.16)';

const styles = StyleSheet.create({
  fill: { flex: 1 },
  close: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    margin: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: glass,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  who: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.lg },
  name: { ...typography.display, color: '#FFFFFF', textAlign: 'center' },
  headline: { ...typography.body, color: '#FFFFFF', opacity: 0.9, textAlign: 'center' },
  halo: { alignItems: 'center', justifyContent: 'center', backgroundColor: glass },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: glass,
  },
  hintText: { ...typography.label, color: '#FFFFFF' },
  warning: {
    ...typography.caption,
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
});
