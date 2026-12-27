import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatDate, toIsoDate } from '@/lib/dates';
import { useContacts } from '@/store/contactsStore';
import type { Contact } from '@/types';

function Row({ contact }: { contact: Contact }) {
  const { colors } = useAppTheme();
  const { fullName, title, workplace } = contact.profile;
  const detail = [title, workplace].filter(Boolean).join(' · ');
  const savedOn = new Date(contact.savedAt);
  const connection = [
    contact.metAt ? `Met at ${contact.metAt}` : '',
    Number.isNaN(savedOn.getTime()) ? '' : formatDate(toIsoDate(savedOn)),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${fullName}, ${detail}${connection ? `, ${connection}` : ''}`}
      accessibilityHint="Opens their card"
      onPress={() => router.push({ pathname: '/contacts/[id]', params: { id: contact.id } })}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      <Avatar name={fullName} photo={contact.profile.photo} size={48} />
      <View style={styles.text}>
        <Text numberOfLines={1} style={[typography.title, { color: colors.text }]}>
          {fullName}
        </Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>
          {detail}
        </Text>
        {connection ? (
          <Text numberOfLines={1} style={[typography.caption, { color: colors.primary }]}>
            {connection}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

export default function ContactsScreen() {
  const contacts = useContacts();
  const sorted = [...contacts].sort((a, b) => a.profile.fullName.localeCompare(b.profile.fullName));

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="People you know" title="My Contacts" />
      {sorted.length === 0 ? (
        <StateView
          icon="people-outline"
          title="No contacts yet"
          message="Scan someone's QR code or receive their card by NFC, then tap Connect to save them."
          actionLabel="Scan a QR code"
          onAction={() => router.push('/scan')}
        />
      ) : (
        <View style={styles.list}>
          {sorted.map((contact) => (
            <Row key={contact.id} contact={contact} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    boxShadow: shadow.card,
  },
  text: { flex: 1, gap: 2 },
  pressed: { transform: [{ scale: 0.98 }] },
});
