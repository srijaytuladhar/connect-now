import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { imageSource } from '@/lib/images';
import type { StoredImage } from '@/types';

/** Width divided by height, falling back to a standard business card. */
export const aspectOf = ({ width, height }: StoredImage) =>
  width > 0 && height > 0 ? width / height : 1.75;

/** A card picture shown whole: never cropped or stretched. */
export function CardImage({ image, label }: { image: StoredImage; label: string }) {
  const { colors } = useAppTheme();
  // Remembered per picture, so a replaced one starts loading afresh.
  const [result, setResult] = useState<{ uri: string; ok: boolean } | null>(null);
  const status = result?.uri === image.uri ? (result.ok ? 'ready' : 'error') : 'loading';

  return (
    <View style={styles.fill}>
      <Image
        key={image.uri}
        source={imageSource(image)}
        accessibilityLabel={label}
        resizeMode="contain"
        style={styles.fill}
        onLoad={() => setResult({ uri: image.uri, ok: true })}
        onError={() => setResult({ uri: image.uri, ok: false })}
      />
      {status === 'ready' ? null : (
        <View style={[styles.overlay, { backgroundColor: colors.surface }]}>
          {status === 'loading' ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
              This picture could not be loaded. Replace it from your profile.
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  error: { ...typography.caption, textAlign: 'center' },
});
