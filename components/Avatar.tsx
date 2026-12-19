import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { gradientFor } from '@/constants/theme';

const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from keeps emoji and other two-unit characters whole.
  return picked.map((word) => Array.from(word)[0]?.toUpperCase() ?? '').join('');
};

interface Props {
  name: string;
  size?: number;
  /** White circle with coloured letters, for use on top of a gradient. */
  inverted?: boolean;
}

export function Avatar({ name, size = 56, inverted = false }: Props) {
  const colors = gradientFor(name);
  const circle = { width: size, height: size, borderRadius: size / 2 };
  const letters = (
    <Text style={[styles.text, { fontSize: size * 0.36, color: inverted ? colors[0] : '#FFFFFF' }]}>
      {initials(name)}
    </Text>
  );

  return inverted ? (
    <View style={[styles.circle, styles.inverted, circle]}>{letters}</View>
  ) : (
    <LinearGradient colors={colors} style={[styles.circle, circle]}>
      {letters}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  inverted: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  text: { fontWeight: '800' },
});
