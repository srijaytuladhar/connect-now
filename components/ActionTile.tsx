import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { IconName } from '@/components/IconBadge';
import { radius, shadow, spacing, typography, type Gradient } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface Props {
  title: string;
  subtitle: string;
  icon: IconName;
  colors: Gradient;
  onPress: () => void;
  loading?: boolean;
}

/** A large tappable row for one way of sharing or receiving. */
export function ActionTile({ title, subtitle, icon, colors, onPress, loading = false }: Props) {
  const theme = useAppTheme().colors;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{ busy: loading, disabled: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: theme.surface, borderColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <LinearGradient colors={colors} style={styles.icon}>
        <Ionicons name={icon} size={28} color="#FFFFFF" />
      </LinearGradient>
      <View style={styles.text}>
        <Text style={[typography.title, { color: theme.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: theme.textMuted }]}>{subtitle}</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={theme.primary} />
      ) : (
        <Ionicons name="chevron-forward" size={22} color={theme.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    boxShadow: shadow.card,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  pressed: { transform: [{ scale: 0.98 }] },
});
