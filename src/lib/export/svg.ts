import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

/**
 * Wraps an inner SVG markup string (typically obtained via the
 * `react-native-qrcode-styled` ref's `toDataURL`/SVG XML output) into a
 * standalone, scalable SVG document and writes it to disk.
 */
export function buildSvgDocument(innerSvg: string, sizePx = 512): string {
  // If the input already includes <svg> tags, pass through; otherwise wrap.
  if (/<svg[\s>]/.test(innerSvg)) {
    return innerSvg;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 ${sizePx} ${sizePx}">
${innerSvg}
</svg>`;
}

export async function shareSvg(svg: string, filename = 'qraft.svg'): Promise<void> {
  const dest = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(dest, svg, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(dest, { mimeType: 'image/svg+xml', UTI: 'public.svg-image' });
}
