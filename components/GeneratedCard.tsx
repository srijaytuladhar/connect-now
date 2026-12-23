import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, StyleSheet, Text, View } from 'react-native';
import { GradientPanel } from '@/components/GradientPanel';
import type { IconName } from '@/components/IconBadge';
import { FlipCard } from '@/components/OfficeCard';
import { gradientFor, spacing, typography, type Gradient } from '@/constants/theme';
import { imageSource } from '@/lib/images';
import type { CardSide, ProfileData } from '@/types';

export const GENERATED_ASPECT = 1.75;
export const GENERATED_MAX_WIDTH = 420;

// A printed card is paper, so it stays light in dark mode too.
const PAPER = '#FBFAF7';
const INK = '#161A36';
const MUTED = '#5C6184';

function Line({ icon, text, accent }: { icon: IconName; text: string; accent: string }) {
  return (
    <View style={styles.line}>
      <Ionicons name={icon} size={13} color={accent} />
      <Text numberOfLines={1} style={styles.lineText}>
        {text}
      </Text>
    </View>
  );
}

function Logo({ profile, size }: { profile: ProfileData; size: number }) {
  if (!profile.logo) return null;
  return (
    <Image
      source={imageSource(profile.logo)}
      accessibilityLabel="Company logo"
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}

function Face({ profile, side }: { profile: ProfileData; side: CardSide }) {
  const { fullName, title, workplace, address, email, phone, logo } = profile;
  const gradient = gradientFor(fullName);
  const accent = gradient[0];

  if (side === 'back') {
    const reversed: Gradient = [gradient[1], gradient[0]];
    return (
      <GradientPanel colors={reversed} style={styles.back}>
        {logo ? (
          <View style={styles.logoTile}>
            <Logo profile={profile} size={64} />
          </View>
        ) : null}
        {workplace ? (
          <Text numberOfLines={2} style={styles.company}>
            {workplace}
          </Text>
        ) : null}
        {logo || workplace ? null : (
          <Text style={styles.backHint}>Add a company name or logo in Profile.</Text>
        )}
      </GradientPanel>
    );
  }

  return (
    <View style={styles.front}>
      <View style={[styles.bar, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.identity}>
            <Text numberOfLines={2} style={styles.name}>
              {fullName}
            </Text>
            {title ? (
              <Text numberOfLines={1} style={[styles.title, { color: accent }]}>
                {title}
              </Text>
            ) : null}
            {workplace ? (
              <Text numberOfLines={1} style={styles.workplace}>
                {workplace}
              </Text>
            ) : null}
          </View>
          <Logo profile={profile} size={52} />
        </View>
        <View style={styles.details}>
          {phone ? <Line icon="call" text={phone} accent={accent} /> : null}
          {email ? <Line icon="mail" text={email} accent={accent} /> : null}
          {address ? <Line icon="location" text={address} accent={accent} /> : null}
        </View>
      </View>
    </View>
  );
}

/** A business card made from the profile details, used when no card photo is uploaded. Tap to turn it over. */
export function GeneratedCard({ profile }: { profile: ProfileData }) {
  return (
    <FlipCard
      aspectRatio={GENERATED_ASPECT}
      maxWidth={GENERATED_MAX_WIDTH}
      label={`Business card for ${profile.fullName}`}
      front={<Face profile={profile} side="front" />}
      back={<Face profile={profile} side="back" />}
    />
  );
}

const styles = StyleSheet.create({
  front: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: PAPER,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#D9D9E3',
  },
  bar: { width: 8 },
  content: { flex: 1, padding: spacing.md, justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  identity: { flex: 1, gap: 2 },
  name: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, color: INK },
  title: { fontSize: 13, fontWeight: '700' },
  workplace: { ...typography.caption, color: MUTED },
  details: { gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lineText: { ...typography.caption, color: INK, flexShrink: 1 },
  back: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 6,
  },
  logoTile: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 8 },
  company: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  backHint: { ...typography.caption, color: '#FFFFFF', textAlign: 'center' },
});
