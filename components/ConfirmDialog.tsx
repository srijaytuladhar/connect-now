import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDialogStore } from '@/store/dialogStore';

/** The app's confirmation popup. Rendered once, at the root; opened with confirmAction(). */
export function ConfirmDialog() {
  const { colors } = useAppTheme();
  const request = useDialogStore((state) => state.request);
  const close = useDialogStore((state) => state.close);

  if (!request) return null;

  const confirm = () => {
    // Close first, so a second tap cannot run the action twice.
    close();
    request.onConfirm();
  };

  return (
    // onRequestClose handles the Android back button.
    <Modal transparent visible animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close popup"
          onPress={close}
          style={styles.backdrop}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={styles.icon}>
            <IconBadge name={request.icon} tone="danger" size={64} />
          </View>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            {request.title}
          </Text>
          <Text style={[styles.message, { color: colors.textMuted }]}>{request.message}</Text>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button title="Cancel" variant="secondary" onPress={close} />
            </View>
            <View style={styles.action}>
              <Button title={request.confirmLabel} variant="danger" onPress={confirm} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  card: {
    width: '100%',
    maxWidth: 380,
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  icon: { alignItems: 'center' },
  title: { ...typography.title, textAlign: 'center' },
  message: { ...typography.body, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
