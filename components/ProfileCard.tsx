import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { ContactDetails } from '@/components/ContactDetails';
import { EducationItem } from '@/components/EducationItem';
import { ExperienceItem } from '@/components/ExperienceItem';
import { GeneratedCard } from '@/components/GeneratedCard';
import { OfficeCard } from '@/components/OfficeCard';
import { SectionTitle } from '@/components/SectionTitle';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { ProfileData } from '@/types';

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
export function ProfileCard({
  profile,
  aboveContact,
}: {
  profile: ProfileData;
  /** Shown between the card and the contact details. */
  aboveContact?: ReactNode;
}) {
  const { colors } = useAppTheme();
  const { yearsOfExperience, experience, education, officeCard } = profile;
  const hasOfficeCard = Boolean(officeCard?.front || officeCard?.back);
  const empty = <Text style={[typography.body, { color: colors.textMuted }]}>Nothing added yet.</Text>;

  return (
    <View style={styles.stack}>
      {officeCard && hasOfficeCard ? (
        <OfficeCard images={officeCard} />
      ) : (
        <View style={[styles.hero, { backgroundColor: colors.surface }]}>
          <View style={styles.generated}>
            <GeneratedCard profile={profile} />
          </View>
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

      {aboveContact}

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
  generated: { padding: spacing.md },
  stats: { flexDirection: 'row', paddingVertical: spacing.md },
  stat: { flex: 1, alignItems: 'center' },
});
