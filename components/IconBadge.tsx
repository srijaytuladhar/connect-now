import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/hooks/useAppTheme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  name: IconName;
  size?: number;
  tone?: 'primary' | 'danger';
}

/** An icon on a soft round background. */
export function IconBadge({ name, size = 40, tone = 'primary' }: Props) {
  const { colors } = useAppTheme();
  const background = tone === 'danger' ? colors.dangerSoft : colors.primarySoft;
  const color = tone === 'danger' ? colors.danger : colors.primary;

  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: background },
      ]}
    >
      <Ionicons name={name} size={size * 0.5} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
});
