import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { spacing } from '@/constants/theme';
import { useImagePick } from '@/hooks/useImagePick';
import { confirmAction } from '@/lib/confirm';
import { deleteImage } from '@/lib/images';
import { showSuccess } from '@/lib/toast';
import { useProfileStore } from '@/store/profileStore';
import type { Profile } from '@/types';

/** Adds, changes or removes the profile photo. Saved as soon as it is picked. */
export function ProfilePhotoEditor({ profile }: { profile: Profile }) {
  const savePhoto = useProfileStore((state) => state.savePhoto);
  const { busy, pick } = useImagePick();
  const { userId, fullName, photo } = profile;

  const choose = () =>
    void pick((picked) => {
      savePhoto(userId, picked);
      deleteImage(photo);
      showSuccess('Photo saved');
    });

  const remove = () =>
    confirmAction('Remove photo?', 'Your initials will be shown instead.', 'Remove', () => {
      savePhoto(userId);
      deleteImage(photo);
      showSuccess('Photo removed');
    });

  return (
    <Card>
      <SectionTitle icon="camera" title="Profile photo" />
      <View style={styles.photo}>
        <Avatar name={fullName} photo={photo} size={112} />
      </View>
      <Button
        title={photo ? 'Change photo' : 'Add photo'}
        variant="secondary"
        icon="image-outline"
        loading={busy}
        onPress={choose}
      />
      {photo ? (
        <Button
          title="Remove photo"
          variant="danger"
          icon="trash-outline"
          disabled={busy}
          onPress={remove}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  photo: { alignItems: 'center', paddingVertical: spacing.sm },
});
