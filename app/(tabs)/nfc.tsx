import { StyleSheet } from 'react-native';
import { ActionTile } from '@/components/ActionTile';
import { FadeIn } from '@/components/FadeIn';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { spacing } from '@/constants/theme';
import { useOpenMethod } from '@/hooks/useOpenMethod';
import { receiveUnavailableReason } from '@/lib/nfc/receive';
import { nfcChannel } from '@/lib/share/nfc';

export default function NfcScreen() {
  const { busy, open } = useOpenMethod();

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScreenHeader eyebrow="Tap to swap" title="NFC" subtitle="Hold two phones together." />
      <FadeIn style={styles.group}>
        <ActionTile
          title="Share via NFC"
          subtitle="Send your card"
          icon="radio"
          colors={['#6B21A8', '#BE185D']}
          loading={busy === 'nfc'}
          onPress={() => void open('nfc', nfcChannel.unavailableReason, '/nfc-share')}
        />
        <ActionTile
          title="Receive via NFC"
          subtitle="Get their card"
          icon="download"
          colors={['#9D174D', '#C2410C']}
          loading={busy === 'nfc-receive'}
          onPress={() => void open('nfc-receive', receiveUnavailableReason, '/nfc-receive')}
        />
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
});
