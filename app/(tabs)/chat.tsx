import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useContacts } from '@/store/contactsStore';
import type { Contact } from '@/types';

function Row({ contact }: { contact: Contact }) {
  const { colors } = useAppTheme();
  const { fullName, title, photo } = contact.profile;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${fullName}`}
      onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: contact.id } })}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      <Avatar name={fullName} photo={photo} size={48} />
      <View style={styles.text}>
        <Text numberOfLines={1} style={[typography.title, { color: colors.text }]}>
          {fullName}
        </Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>
          {title || 'Tap to start chatting'}
        </Text>
      </View>
      <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
    </Pressable>
  );
}

export default function ChatScreen() {
  const contacts = useContacts();
  const sorted = [...contacts].sort((a, b) => a.profile.fullName.localeCompare(b.profile.fullName));

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="Messages" title="Chat" subtitle="Pick a contact to start a chat." />
      {sorted.length === 0 ? (
        <StateView
          icon="chatbubbles-outline"
          title="No contacts to chat with"
          message="Save someone's card first, then you can chat with them here."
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
  text: { flex: 1 },
  pressed: { opacity: 0.7 },
});
