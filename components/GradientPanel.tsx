import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brandGradient, type Gradient } from '@/constants/theme';

interface Props {
  children: ReactNode;
  colors?: Gradient;
  style?: StyleProp<ViewStyle>;
}

/** A gradient surface with two soft circles behind the content. */
export function GradientPanel({ children, colors = brandGradient, style }: Props) {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.panel, style]}
    >
      <View style={[styles.circle, styles.large]} />
      <View style={[styles.circle, styles.small]} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden' },
  circle: { position: 'absolute', backgroundColor: 'rgba(255, 255, 255, 0.10)' },
  large: { width: 220, height: 220, borderRadius: 110, top: -90, right: -60 },
  small: { width: 130, height: 130, borderRadius: 65, bottom: -55, left: -35 },
});
