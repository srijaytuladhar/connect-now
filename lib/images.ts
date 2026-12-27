import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform, type ImageSourcePropType } from 'react-native';
import { createId } from '@/lib/crypto';
import type { StoredImage } from '@/types';

const FOLDER = 'images';
const BUNDLED_PREFIX = 'bundled:';
/** Pictures that ship with the app, for the demo users. */
const BUNDLED: Record<string, ImageSourcePropType> = {
  'srijay-front': require('@/assets/cards/srijay-front.png'),
  'srijay-back': require('@/assets/cards/srijay-back.png'),
  'kumar-front': require('@/assets/cards/kumar-front.png'),
  'kumar-back': require('@/assets/cards/kumar-back.png'),
  'srijay-photo': require('@/assets/photos/srijay.jpg'),
  'kumar-photo': require('@/assets/photos/kumar.jpg'),
};
/** The browser keeps pictures in localStorage, which only holds a few megabytes. */
const MAX_WEB_CHARS = 1_500_000;

/**
 * What an Image needs to show a stored picture. Only the file name is stored for a phone
 * image: the app's own folder can move when the app is updated, so the path is worked out
 * each time.
 */
export function imageSource({ uri }: StoredImage): ImageSourcePropType {
  if (uri.startsWith(BUNDLED_PREFIX)) return BUNDLED[uri.slice(BUNDLED_PREFIX.length)];
  if (uri.startsWith('data:')) return { uri };
  return { uri: new File(Paths.document, FOLDER, uri).uri };
}

/**
 * Lets the user choose a picture and keeps a copy of it, uncropped. Returns null if they
 * cancel. Throws an Error with a message fit to show.
 */
export async function pickImage(): Promise<StoredImage | null> {
  const web = Platform.OS === 'web';
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    // The browser's own address for a picked file stops working after a reload.
    base64: web,
  });
  if (result.canceled) return null;

  const { uri, width, height, mimeType, base64 } = result.assets[0];
  if (web) {
    if (!base64) throw new Error('Could not read that picture.');
    if (base64.length > MAX_WEB_CHARS) {
      throw new Error('That picture is too large for the browser version. Choose one under 1 MB.');
    }
    return { uri: `data:${mimeType ?? 'image/jpeg'};base64,${base64}`, width, height };
  }

  const folder = new Directory(Paths.document, FOLDER);
  folder.create({ idempotent: true, intermediates: true });
  const source = new File(uri);
  const name = `${createId()}${source.extension || '.jpg'}`;
  await source.copy(new File(folder, name));
  return { uri: name, width, height };
}

/** Removes the stored copy of a picture that is no longer used. */
export function deleteImage(image: StoredImage | undefined) {
  if (!image || image.uri.startsWith('data:') || image.uri.startsWith(BUNDLED_PREFIX)) return;
  try {
    const file = new File(Paths.document, FOLDER, image.uri);
    if (file.exists) file.delete();
  } catch {
    // A file left behind only takes up space.
  }
}
