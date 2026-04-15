/**
 * Catalog of QR content types the user can generate.
 * Order here drives the order on the Generate tab.
 */
export type QRContentType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'phone'
  | 'sms';

export type QRTypeMeta = {
  type: QRContentType;
  label: string;
  description: string;
  icon: string; // Ionicons name
};

export const QR_TYPES: readonly QRTypeMeta[] = [
  { type: 'url', label: 'Website', description: 'Link to any URL', icon: 'link-outline' },
  { type: 'text', label: 'Text', description: 'Plain text or a note', icon: 'document-text-outline' },
  { type: 'wifi', label: 'Wi-Fi', description: 'Share network credentials', icon: 'wifi-outline' },
  { type: 'vcard', label: 'Contact', description: 'Share a contact card', icon: 'person-outline' },
  { type: 'email', label: 'Email', description: 'Compose an email', icon: 'mail-outline' },
  { type: 'phone', label: 'Phone', description: 'One-tap dial', icon: 'call-outline' },
  { type: 'sms', label: 'SMS', description: 'Pre-filled text message', icon: 'chatbox-outline' },
] as const;

export function getQRTypeMeta(type: QRContentType): QRTypeMeta {
  const found = QR_TYPES.find((t) => t.type === type);
  if (!found) {
    throw new Error(`Unknown QR type: ${type}`);
  }
  return found;
}
