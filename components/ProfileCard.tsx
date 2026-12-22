import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { ContactDetails } from '@/components/ContactDetails';
import { EducationItem } from '@/components/EducationItem';
import { ExperienceItem } from '@/components/ExperienceItem';
import { GradientPanel } from '@/components/GradientPanel';
import type { IconName } from '@/components/IconBadge';
import { OfficeCard } from '@/components/OfficeCard';
import { SectionTitle } from '@/components/SectionTitle';
import { gradientFor, radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { ProfileData } from '@/types';

function Chip({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name={icon} size={15} color="#FFFFFF" />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.stat}>
      <Text style={[typography.heading, { color: colors.text }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

/** The digital business card, used for your own profile and for scanned ones. */
export function ProfileCard({ profile }: { profile: ProfileData }) {
  const { colors } = useAppTheme();
  const { fullName, title, workplace, address, yearsOfExperience, experience, education, officeCard } =
    profile;
  const hasOfficeCard = Boolean(officeCard?.front || officeCard?.back);
  const empty = <Text style={[typography.body, { color: colors.textMuted }]}>Nothing added yet.</Text>;

  return (
    <View style={styles.stack}>
      {officeCard && hasOfficeCard ? (
        <OfficeCard images={officeCard} />
      ) : (
        <View style={[styles.hero, { backgroundColor: colors.surface }]}>
          <GradientPanel colors={gradientFor(fullName)} style={styles.face}>
            <Avatar name={fullName} photo={profile.photo} size={84} inverted />
            <Text accessibilityRole="header" style={styles.name}>
              {fullName}
            </Text>
            <Text style={styles.headline}>{title}</Text>
            {workplace || address ? (
              <View style={styles.chips}>
                {workplace ? <Chip icon="business" text={workplace} /> : null}
                {address ? <Chip icon="location" text={address} /> : null}
              </View>
            ) : null}
          </GradientPanel>
          <View style={styles.stats}>
            {yearsOfExperience !== null ? (
              <Stat
                value={String(yearsOfExperience)}
                label={yearsOfExperience === 1 ? 'Year' : 'Years'}
              />
            ) : null}
            <Stat value={String(experience.length)} label={experience.length === 1 ? 'Role' : 'Roles'} />
            <Stat
              value={String(education.length)}
              label={education.length === 1 ? 'Qualification' : 'Qualifications'}
            />
          </View>
        </View>
      )}

      <ContactDetails profile={profile} showIdentity={hasOfficeCard} />

      <Card>
        <SectionTitle icon="briefcase" title="Work experience" />
        {experience.length === 0 ? (
          empty
        ) : (
          <View>
            {experience.map((item, index) => (
              <ExperienceItem key={item.id} item={item} isLast={index === experience.length - 1} />
            ))}
          </View>
        )}
      </Card>

      <Card>
        <SectionTitle icon="school" title="Education" />
        {education.length === 0 ? (
          empty
        ) : (
          <View>
            {education.map((item, index) => (
              <EducationItem key={item.id} item={item} isLast={index === education.length - 1} />
            ))}
          </View>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  hero: { borderRadius: radius.lg, overflow: 'hidden', boxShadow: shadow.card },
  face: { alignItems: 'center', gap: spacing.xs, padding: spacing.lg },
  name: { ...typography.display, color: '#FFFFFF', textAlign: 'center', marginTop: spacing.sm },
  headline: { ...typography.body, color: '#FFFFFF', textAlign: 'center', opacity: 0.92 },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  chipText: { ...typography.caption, color: '#FFFFFF', fontWeight: '600', flexShrink: 1 },
  stats: { flexDirection: 'row', paddingVertical: spacing.md },
  stat: { flex: 1, alignItems: 'center' },
});
