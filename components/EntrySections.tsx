import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EducationItem } from '@/components/EducationItem';
import { ExperienceItem } from '@/components/ExperienceItem';
import type { IconName } from '@/components/IconBadge';
import { SectionTitle } from '@/components/SectionTitle';
import { typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { confirmAction } from '@/lib/confirm';
import { showSuccess } from '@/lib/toast';
import { LIMITS } from '@/lib/validation';
import { useProfileStore } from '@/store/profileStore';
import type { Profile } from '@/types';

function confirmDelete(what: string, onConfirm: () => void) {
  confirmAction(`Delete ${what}?`, 'This cannot be undone.', 'Delete', onConfirm);
}

interface SectionProps {
  title: string;
  icon: IconName;
  emptyText: string;
  addLabel: string;
  count: number;
  onAdd: () => void;
  children: ReactNode;
}

function Section({ title, icon, emptyText, addLabel, count, onAdd, children }: SectionProps) {
  const { colors } = useAppTheme();

  return (
    <Card>
      <SectionTitle icon={icon} title={title} />
      {count === 0 ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>{emptyText}</Text>
      ) : (
        <View>{children}</View>
      )}
      {count < LIMITS.entries ? (
        <Button title={addLabel} variant="secondary" icon="add" onPress={onAdd} />
      ) : (
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          You have reached the limit of {LIMITS.entries} entries.
        </Text>
      )}
    </Card>
  );
}

/** Editable education and work experience lists. */
export function EntrySections({ profile }: { profile: Profile }) {
  const deleteEducation = useProfileStore((state) => state.deleteEducation);
  const deleteExperience = useProfileStore((state) => state.deleteExperience);
  const { userId, education, experience } = profile;

  return (
    <>
      <Section
        title="Education"
        icon="school"
        emptyText="No education added yet."
        addLabel="Add education"
        count={education.length}
        onAdd={() => router.push({ pathname: '/education/[id]', params: { id: 'new' } })}
      >
        {education.map((item, index) => (
          <EducationItem
            key={item.id}
            item={item}
            isLast={index === education.length - 1}
            onEdit={() => router.push({ pathname: '/education/[id]', params: { id: item.id } })}
            onDelete={() =>
              confirmDelete(item.degree, () => {
                deleteEducation(userId, item.id);
                showSuccess('Education deleted');
              })
            }
          />
        ))}
      </Section>

      <Section
        title="Work experience"
        icon="briefcase"
        emptyText="No work experience added yet."
        addLabel="Add work experience"
        count={experience.length}
        onAdd={() => router.push({ pathname: '/experience/[id]', params: { id: 'new' } })}
      >
        {experience.map((item, index) => (
          <ExperienceItem
            key={item.id}
            item={item}
            isLast={index === experience.length - 1}
            onEdit={() => router.push({ pathname: '/experience/[id]', params: { id: item.id } })}
            onDelete={() =>
              confirmDelete(item.jobTitle, () => {
                deleteExperience(userId, item.id);
                showSuccess('Work experience deleted');
              })
            }
          />
        ))}
      </Section>
    </>
  );
}
