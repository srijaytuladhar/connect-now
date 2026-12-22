import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { gradientFor } from '@/constants/theme';
import { imageSource } from '@/lib/images';
import type { StoredImage } from '@/types';

const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from keeps emoji and other two-unit characters whole.
  return picked.map((word) => Array.from(word)[0]?.toUpperCase() ?? '').join('');
};

interface Props {
  name: string;
  /** Without one (or if it cannot be read) a placeholder with initials is shown. */
  photo?: StoredImage;
  size?: number;
  /** White circle with coloured letters, for use on top of a gradient. */
  inverted?: boolean;
}

export function Avatar({ name, photo, size = 56, inverted = false }: Props) {
  const colors = gradientFor(name);
  const circle = { width: size, height: size, borderRadius: size / 2 };
  const [failed, setFailed] = useState<string | null>(null);

  if (photo && failed !== photo.uri) {
    return (
      <Image
        source={imageSource(photo)}
        accessibilityLabel={`Photo of ${name || 'you'}`}
        resizeMode="cover"
        style={[circle, inverted && styles.inverted]}
        onError={() => setFailed(photo.uri)}
      />
    );
  }

  const color = inverted ? colors[0] : '#FFFFFF';
  const content = initials(name) ? (
    <Text style={[styles.text, { fontSize: size * 0.36, color }]}>{initials(name)}</Text>
  ) : (
    <Ionicons name="person" size={size * 0.5} color={color} />
  );

  return inverted ? (
    <View style={[styles.circle, styles.inverted, circle]}>{content}</View>
  ) : (
    <LinearGradient colors={colors} style={[styles.circle, circle]}>
      {content}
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
