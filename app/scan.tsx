import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { StateView } from '@/components/StateView';
import { radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { decodeSharePayload } from '@/lib/sharePayload';
import { hideToast, showError } from '@/lib/toast';
import { useProfileStore } from '@/store/profileStore';

export default function ScanScreen() {
  const { colors } = useAppTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const isFocused = useIsFocused();
  const setReceived = useProfileStore((state) => state.setReceived);
  // The camera reports the same code many times a second; handle it once.
  const handled = useRef(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(0);

  const undetermined = permission?.status === 'undetermined';
  useEffect(() => {
    if (undetermined) void requestPermission();
  }, [undetermined, requestPermission]);

  if (!permission) return <StateView loading title="Checking camera access…" />;

  if (!permission.granted) {
    return permission.canAskAgain ? (
      <StateView
        title="Camera access needed"
        message="The camera is used only to scan profile QR codes."
        actionLabel="Allow camera"
        onAction={() => void requestPermission()}
      />
    ) : (
      <StateView
        isError
        title="Camera access is turned off"
        message="Allow camera access in your phone's settings, then come back."
        actionLabel="Open settings"
        onAction={() => {
          Linking.openSettings().catch(() => showError('Could not open settings'));
        }}
      />
    );
  }

  if (cameraError) {
    return (
      <StateView
        isError
        title="The camera could not start"
        message={cameraError}
        actionLabel="Try again"
        onAction={() => {
          setCameraError(null);
          setCameraKey((key) => key + 1);
        }}
      />
    );
  }

  const onScanned = ({ data }: BarcodeScanningResult) => {
    if (handled.current) return;
    handled.current = true;
    const result = decodeSharePayload(data);
    if (!result.ok) {
      setScanError(result.error);
      showError(result.error);
      return;
    }
    hideToast(); // Clear any error left over from an earlier attempt.
    setReceived(result.profile);
    router.replace('/received');
  };

  if (scanError) {
    return (
      <StateView
        isError
        title="Could not read that code"
        message={scanError}
        actionLabel="Scan again"
        onAction={() => {
          handled.current = false;
          setScanError(null);
        }}
      />
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[styles.fill, { backgroundColor: colors.background }]}
    >
      <View style={styles.preview}>
        {isFocused ? (
          <CameraView
            key={cameraKey}
            style={styles.fill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={onScanned}
            onMountError={({ message }) => setCameraError(message)}
          />
        ) : null}
        <View style={styles.guide}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>
      </View>
      <Text style={[styles.hint, { color: colors.text }]}>
        Point the camera at a Profile Share QR code.
      </Text>
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  preview: { flex: 1, margin: spacing.md, borderRadius: radius.lg, overflow: 'hidden' },
  hint: { ...typography.body, textAlign: 'center', padding: spacing.md },
  guide: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  frame: { width: '68%', aspectRatio: 1, maxWidth: 280 },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: '#FFFFFF' },
  topLeft: { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 18 },
  topRight: { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 18 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 18 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 18 },
});
