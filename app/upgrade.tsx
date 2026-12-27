import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { showSuccess } from '@/lib/toast';

/** true or false for a tick or a cross, or text for a limit. */
type Value = boolean | string;

const FEATURES: { name: string; free: Value; premium: Value }[] = [
  { name: 'Digital business card', free: true, premium: true },
  { name: 'Share by QR code', free: true, premium: true },
  { name: 'Light and dark themes', free: true, premium: true },
  { name: 'Saved contacts', free: 'Up to 5', premium: 'Unlimited' },
  { name: 'Share and receive by NFC', free: false, premium: true },
  { name: 'Generated card front and back', free: false, premium: true },
  { name: 'Company logo on your card', free: false, premium: true },
  { name: 'Upload your own card photos', free: false, premium: true },
  { name: 'Chat with contacts', free: false, premium: true },
  { name: 'Where and when you met notes', free: false, premium: true },
  { name: 'Call, WhatsApp and text shortcuts', free: false, premium: true },
  { name: 'Priority support', free: false, premium: true },
];

function Cell({ value, premium }: { value: Value; premium?: boolean }) {
  const { colors } = useAppTheme();
  if (typeof value === 'string') {
    return (
      <Text
        style={[styles.cellText, { color: premium ? colors.primary : colors.text }]}
        accessibilityLabel={value}
      >
        {value}
      </Text>
    );
  }
  return value ? (
    <Ionicons
      name="checkmark-circle"
      size={24}
      color={premium ? colors.primary : '#1E9E5A'}
      accessibilityLabel="Included"
    />
  ) : (
    <Ionicons name="close-circle-outline" size={24} color={colors.textMuted} accessibilityLabel="Not included" />
  );
}

export default function UpgradeScreen() {
  const { colors } = useAppTheme();

  return (
    <Screen>
      <ScreenHeader
        eyebrow="Plans"
        title="Go Premium"
        subtitle="Get every feature for one small yearly price."
      />
      <Card style={styles.table}>
        <View style={styles.row}>
          <View style={styles.feature} />
          <View style={styles.col}>
            <Text style={[typography.label, { color: colors.text }]}>Free</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Rs. 0</Text>
          </View>
          <View style={[styles.col, styles.premiumCol, { backgroundColor: colors.primarySoft }]}>
            <Text style={[typography.label, { color: colors.primary }]}>Premium</Text>
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
              Rs. 150 / year
            </Text>
          </View>
        </View>
        {FEATURES.map((item) => (
          <View
            key={item.name}
            style={[styles.row, styles.line, { borderTopColor: colors.border }]}
            accessible
            accessibilityLabel={`${item.name}. Free: ${
              typeof item.free === 'string' ? item.free : item.free ? 'included' : 'not included'
            }. Premium: ${typeof item.premium === 'string' ? item.premium : 'included'}`}
          >
            <Text style={[styles.feature, typography.caption, { color: colors.text }]}>{item.name}</Text>
            <View style={styles.col}>
              <Cell value={item.free} />
            </View>
            <View style={[styles.col, { backgroundColor: colors.primarySoft }]}>
              <Cell value={item.premium} premium />
            </View>
          </View>
        ))}
      </Card>
      <Button
        title="Upgrade to Premium · Rs. 150 / year"
        icon="sparkles"
        onPress={() => showSuccess('Premium checkout is coming soon')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  table: { padding: spacing.sm, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
  feature: { flex: 1.6, paddingVertical: spacing.sm, paddingRight: spacing.sm, alignSelf: 'center' },
  col: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm },
  premiumCol: { borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  cellText: { ...typography.caption, fontWeight: '700', textAlign: 'center' },
});
