import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import type { IconName } from '@/components/IconBadge';
import { SectionTitle } from '@/components/SectionTitle';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { ProfileData } from '@/types';

function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text selectable style={[styles.value, { color: colors.text }]}>
        {value}
      </Text>
    </View>
  );
}

interface Props {
  profile: ProfileData;
  /** Names the person here too, for when the office card replaces the card header. */
  showIdentity: boolean;
}

export function ContactDetails({ profile, showIdentity }: Props) {
  const { colors } = useAppTheme();
  const { fullName, title, photo, email, phone } = profile;

  return (
    <Card>
      <SectionTitle icon="call" title="Contact" />
      {showIdentity ? (
        <View style={styles.row}>
          <Avatar name={fullName} photo={photo} />
          <View style={styles.value}>
            <Text style={[typography.title, { color: colors.text }]}>{fullName}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>{title}</Text>
          </View>
        </View>
      ) : null}
      {email ? <Row icon="mail-outline" label="Email" value={email} /> : null}
      {phone ? <Row icon="call-outline" label="Phone" value={phone} /> : null}
      {email || phone ? null : (
        <Text style={[typography.body, { color: colors.textMuted }]}>No email or phone added yet.</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { ...typography.body, flex: 1 },
});
