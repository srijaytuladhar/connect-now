import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Avatar } from '@/components/Avatar';
import { gradientFor } from '@/constants/theme';
import { DECORATION_OPACITY, type QrArt } from '@/lib/qrArt';

interface Props {
  art: QrArt;
  /** Whose colours and initials to use. */
  name: string;
  diameter: number;
}

/**
 * The circular QR code. The disc is white in both themes, with dark ink, because many
 * scanners cannot read inverted codes.
 */
export const CircleQr = memo(function CircleQr({ art, name, diameter }: Props) {
  const [from, to] = gradientFor(name);
  const { count, size, badgeRadius } = art;
  // Code coordinates start at its top-left module, so the circle extends to negative values.
  const start = (count - size) / 2;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="QR code containing your profile"
      style={[styles.box, { width: diameter, height: diameter }]}
    >
      <Svg width={diameter} height={diameter} viewBox={`${start} ${start} ${size} ${size}`}>
        <Defs>
          <LinearGradient
            id="qrInk"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2={count}
            y2={count}
          >
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Circle cx={count / 2} cy={count / 2} r={size / 2} fill="#FFFFFF" />
        <Path d={art.decoration} fill={from} fillOpacity={DECORATION_OPACITY} />
        <Path d={art.modules} fill="url(#qrInk)" />
        <Path d={art.eyes} fill={from} fillRule="evenodd" />
      </Svg>
      {badgeRadius > 0 ? (
        <View style={styles.badge}>
          <Avatar name={name} size={((badgeRadius - 0.6) * 2 * diameter) / size} />
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute' },
});
