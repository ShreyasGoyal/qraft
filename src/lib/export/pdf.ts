import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/**
 * Converts a captured PNG (data URI or http(s) URL) into a printable PDF.
 * Uses expo-print's HTML wrapper — works with the same image source that PNG
 * export produces, so we don't need to rerender the QR code.
 */
export async function buildPdf({
  pngDataUri,
  title = 'qraft QR Code',
  printSizeIn = 4,
}: {
  pngDataUri: string;
  title?: string;
  printSizeIn?: number;
}): Promise<{ uri: string }> {
  const sizeIn = `${printSizeIn}in`;
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { margin: 0.5in; }
    body { margin: 0; font-family: -apple-system, system-ui, sans-serif; }
    .wrap { display: flex; align-items: center; justify-content: center; min-height: 9.5in; }
    .qr { width: ${sizeIn}; height: ${sizeIn}; }
    .caption { text-align: center; color: #777; font-size: 12px; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div>
      <img class="qr" src="${escapeHtml(pngDataUri)}" />
      <div class="caption">${escapeHtml(title)}</div>
    </div>
  </div>
</body>
</html>`;
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return { uri };
}

export async function sharePdf(uri: string, filename = 'qraft.pdf'): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: filename,
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
