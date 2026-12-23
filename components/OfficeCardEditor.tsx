import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { aspectOf, CardImage } from '@/components/CardImage';
import { GeneratedCard } from '@/components/GeneratedCard';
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

/** Adds or removes the company logo shown on the generated card. */
function LogoEditor({ profile }: { profile: Profile }) {
  const { colors } = useAppTheme();
  const saveLogo = useProfileStore((state) => state.saveLogo);
  const { busy, pick } = useImagePick();
  const { userId, logo } = profile;

  const choose = () =>
    void pick((picked) => {
      saveLogo(userId, picked);
      deleteImage(logo);
      showSuccess('Logo saved');
    });

  const remove = () =>
    confirmAction('Remove logo?', 'The card will show your company name instead.', 'Remove', () => {
      saveLogo(userId);
      deleteImage(logo);
      showSuccess('Logo removed');
    });

  return (
    <View style={styles.side}>
      <Text style={[typography.label, { color: colors.text }]}>Company logo</Text>
      <Button
        title={logo ? 'Change logo' : 'Add company logo'}
        variant="secondary"
        icon="image-outline"
        loading={busy}
        onPress={choose}
      />
      {logo ? (
        <Button
          title="Remove logo"
          variant="danger"
          icon="trash-outline"
          disabled={busy}
          onPress={remove}
        />
      ) : null}
    </View>
  );
}

type Mode = 'generate' | 'upload';

/** Lets the user show a generated business card, or photos of their printed one. */
export function OfficeCardEditor({ profile }: { profile: Profile }) {
  const { colors } = useAppTheme();
  const { userId, officeCard } = profile;
  const saveOfficeCard = useProfileStore((state) => state.saveOfficeCard);
  const hasImages = Boolean(officeCard?.front || officeCard?.back);
  const [wantsUpload, setWantsUpload] = useState(false);
  // A saved picture always means upload mode, so the card shown matches what is edited.
  const mode: Mode = hasImages || wantsUpload ? 'upload' : 'generate';

  const useGenerated = () => {
    if (!hasImages) {
      setWantsUpload(false);
      return;
    }
    confirmAction(
      'Use a generated card?',
      'Your uploaded card pictures will be removed from this phone.',
      'Use generated card',
      () => {
        const { front, back } = officeCard ?? {};
        saveOfficeCard(userId, 'front');
        saveOfficeCard(userId, 'back');
        deleteImage(front);
        deleteImage(back);
        setWantsUpload(false);
        showSuccess('Using a generated card');
      },
    );
  };

  return (
    <Card>
      <SectionTitle icon="card" title="Business card" />
      <Text style={[typography.caption, { color: colors.textMuted }]}>
        Generate a card from your details, or upload photos of your printed card to show instead.
        Photos stay on this phone and are not sent by QR code or NFC.
      </Text>
      <View style={styles.modes}>
        <View style={styles.mode}>
          <Button
            title="Generate card"
            variant={mode === 'generate' ? 'primary' : 'secondary'}
            icon="sparkles-outline"
            accessibilityLabel="Generate a business card from my details"
            onPress={useGenerated}
          />
        </View>
        <View style={styles.mode}>
          <Button
            title="Upload photo"
            variant={mode === 'upload' ? 'primary' : 'secondary'}
            icon="image-outline"
            accessibilityLabel="Upload a photo of my business card"
            onPress={() => setWantsUpload(true)}
          />
        </View>
      </View>
      {mode === 'generate' ? (
        <>
          <GeneratedCard profile={profile} />
          <LogoEditor profile={profile} />
        </>
      ) : (
        <>
          <Side userId={userId} side="front" image={officeCard?.front} />
          <Side userId={userId} side="back" image={officeCard?.back} />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', gap: spacing.sm },
  mode: { flex: 1 },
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
