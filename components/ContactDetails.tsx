import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import type { IconName } from '@/components/IconBadge';
import { SectionTitle } from '@/components/SectionTitle';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { showError } from '@/lib/toast';
import type { ProfileData } from '@/types';

/** Opens the phone dialer or the mail app, with the number or address already filled in. */
async function open(url: string, failure: string) {
  try {
    await Linking.openURL(url);
  } catch {
    showError(failure);
  }
}

function Row({
  icon,
  label,
  value,
  onPress,
  action,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
  action: string;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${action} ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, styles.tap, pressed && styles.pressed]}
    >
      <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.value}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[typography.body, { color: colors.primary }]}>{value}</Text>
      </View>
    </Pressable>
  );
}

/** Lets the user pick how to reach a phone number: call, WhatsApp or a text message. */
function PhoneActions({ phone, onClose }: { phone: string; onClose: () => void }) {
  const { colors } = useAppTheme();
  const dial = phone.replace(/[^\d+*#]/g, '');
  // WhatsApp wants the number in international form, digits only.
  const whatsapp = dial.replace(/\D/g, '');

  const go = (url: string, failure: string) => {
    onClose();
    void open(url, failure);
  };

  const options: { title: string; icon: IconName; url: string; failure: string }[] = [
    { title: 'Call', icon: 'call', url: `tel:${dial}`, failure: 'Could not open the phone dialer' },
    {
      title: 'WhatsApp',
      icon: 'logo-whatsapp',
      url: `https://wa.me/${whatsapp}`,
      failure: 'Could not open WhatsApp',
    },
    { title: 'Text message', icon: 'chatbubble', url: `sms:${dial}`, failure: 'Could not open messages' },
  ];

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
            {phone}
          </Text>
          {options.map((option) => (
            <Pressable
              key={option.title}
              accessibilityRole="button"
              accessibilityLabel={`${option.title} ${phone}`}
              onPress={() => go(option.url, option.failure)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            >
              <View
                style={[
                  styles.badge,
                  { backgroundColor: option.icon === 'logo-whatsapp' ? '#25D366' : colors.primarySoft },
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={22}
                  color={option.icon === 'logo-whatsapp' ? '#FFFFFF' : colors.primary}
                />
              </View>
              <Text style={[typography.body, { color: colors.text }]}>{option.title}</Text>
            </Pressable>
          ))}
          <Button title="Cancel" variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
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
  const [choosing, setChoosing] = useState(false);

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
      {email ? (
        <Row
          icon="mail"
          label="Email"
          value={email}
          action="Email"
          onPress={() => void open(`mailto:${email.trim()}`, 'No email app found on this phone')}
        />
      ) : null}
      {phone ? (
        <Row
          icon="call"
          label="Phone"
          value={phone}
          action="Contact"
          onPress={() => setChoosing(true)}
        />
      ) : null}
      {choosing && phone ? <PhoneActions phone={phone} onClose={() => setChoosing(false)} /> : null}
      {email || phone ? null : (
        <Text style={[typography.body, { color: colors.textMuted }]}>No email or phone added yet.</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { ...typography.body, flex: 1 },
  tap: { minHeight: MIN_TAP_SIZE },
  pressed: { opacity: 0.6 },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheet: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
  },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: MIN_TAP_SIZE },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
