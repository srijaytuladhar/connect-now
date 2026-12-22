import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { aspectOf, CardImage } from '@/components/CardImage';
import { SectionTitle } from '@/components/SectionTitle';
import { radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useImagePick } from '@/hooks/useImagePick';
import { confirmAction } from '@/lib/confirm';
import { deleteImage } from '@/lib/images';
import { showSuccess } from '@/lib/toast';
import { useProfileStore } from '@/store/profileStore';
import type { CardSide, Profile, StoredImage } from '@/types';

function Side({ userId, side, image }: { userId: string; side: CardSide; image?: StoredImage }) {
  const { colors } = useAppTheme();
  const saveOfficeCard = useProfileStore((state) => state.saveOfficeCard);
  const { busy, pick } = useImagePick();
  const name = side === 'front' ? 'Front' : 'Back';

  const choose = () =>
    void pick((picked) => {
      saveOfficeCard(userId, side, picked);
      deleteImage(image);
      showSuccess(`${name} image saved`);
    });

  const remove = () =>
    confirmAction(`Remove ${side} image?`, 'This cannot be undone.', 'Remove', () => {
      saveOfficeCard(userId, side);
      deleteImage(image);
      showSuccess(`${name} image removed`);
    });

  return (
    <View style={styles.side}>
      <Text style={[typography.label, { color: colors.text }]}>{name}</Text>
      {image ? (
        <>
          <View style={[styles.preview, { aspectRatio: aspectOf(image) }]}>
            <CardImage image={image} label={`Preview of the ${side} of your office card`} />
          </View>
          <Button
            title="Replace"
            variant="secondary"
            icon="image-outline"
            accessibilityLabel={`Replace ${side} image`}
            loading={busy}
            onPress={choose}
          />
          <Button
            title="Remove"
            variant="danger"
            icon="trash-outline"
            accessibilityLabel={`Remove ${side} image`}
            disabled={busy}
            onPress={remove}
          />
        </>
      ) : (
        <>
          <View style={[styles.empty, { borderColor: colors.border }]}>
            <Text style={[typography.caption, { color: colors.textMuted }]}>No image yet</Text>
          </View>
          <Button
            title={`Add ${side} image`}
            variant="secondary"
            icon="add"
            loading={busy}
            onPress={choose}
          />
        </>
      )}
    </View>
  );
}

/** Adds, previews, replaces and removes the pictures of the printed office card. */
export function OfficeCardEditor({ profile }: { profile: Profile }) {
  const { colors } = useAppTheme();
  const { userId, officeCard } = profile;

  return (
    <Card>
      <SectionTitle icon="card" title="Office business card" />
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        Add pictures of your printed card to show it in place of the card header. They stay on this
        phone and are not sent by QR code or NFC.
      </Text>
      <Side userId={userId} side="front" image={officeCard?.front} />
      <Side userId={userId} side="back" image={officeCard?.back} />
    </Card>
  );
}

const styles = StyleSheet.create({
  side: { gap: spacing.sm },
  preview: { width: '100%', maxWidth: 360, maxHeight: 360, alignSelf: 'center' },
  empty: {
    aspectRatio: 1.75,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
  },
});
