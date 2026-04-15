import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { captureRef, type CaptureOptions } from 'react-native-view-shot';

export type ExportResult = {
  uri: string;
  mediaAssetId?: string;
};

const CAPTURE_OPTIONS: CaptureOptions = {
  format: 'png',
  quality: 1,
  result: 'tmpfile',
};

export async function captureToPng(ref: React.RefObject<unknown>): Promise<string> {
  const node = ref.current;
  if (!node) throw new Error('Nothing to capture yet — preview not mounted.');
  return captureRef(node as never, CAPTURE_OPTIONS);
}

export async function savePngToPhotos(
  ref: React.RefObject<unknown>,
): Promise<ExportResult> {
  const tmpUri = await captureToPng(ref);
  const perm = await MediaLibrary.requestPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Photo library permission was denied.');
  }
  const asset = await MediaLibrary.createAssetAsync(tmpUri);
  return { uri: tmpUri, mediaAssetId: asset.id };
}

export async function sharePng(ref: React.RefObject<unknown>, filename = 'qraft.png'): Promise<void> {
  const tmpUri = await captureToPng(ref);
  // Move into a stable cache path with the desired filename so the share sheet
  // shows a sensible name on Android.
  const dest = `${FileSystem.cacheDirectory}${filename}`;
  try {
    await FileSystem.deleteAsync(dest, { idempotent: true });
  } catch {}
  await FileSystem.copyAsync({ from: tmpUri, to: dest });

  if (!(await Sharing.isAvailableAsync())) {
    if (Platform.OS === 'web') {
      throw new Error('Sharing is not available on web.');
    }
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(dest, { mimeType: 'image/png', UTI: 'public.png' });
}
