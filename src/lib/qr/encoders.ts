import type {
  EmailPayload,
  QRContent,
  SmsPayload,
  VCardPayload,
  WifiPayload,
} from './types';

/**
 * Pure encoders: domain object → string ready to embed in a QR code.
 * Kept side-effect free so they can be unit tested without RN at all.
 */

const WIFI_SPECIAL = /([\\;,":])/g;
function escapeWifi(input: string): string {
  return input.replace(WIFI_SPECIAL, '\\$1');
}

const VCARD_SPECIAL = /([\\;,])/g;
function escapeVCardValue(input: string): string {
  return input.replace(VCARD_SPECIAL, '\\$1').replace(/\n/g, '\\n');
}

export function encodeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error('URL is required');
  }
  if (/^[a-z][a-z0-9+\-.]*:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function encodeText(value: string): string {
  if (!value) throw new Error('Text is required');
  return value;
}

/**
 * WiFi spec: WIFI:T:<auth>;S:<ssid>;P:<pass>;H:<true|false>;;
 * Special characters \ ; , " : must be backslash-escaped inside SSID/password.
 */
export function encodeWifi(payload: WifiPayload): string {
  if (!payload.ssid) throw new Error('SSID is required');
  const auth = payload.auth;
  const parts = [`T:${auth}`, `S:${escapeWifi(payload.ssid)}`];
  if (auth !== 'nopass') {
    parts.push(`P:${escapeWifi(payload.password ?? '')}`);
  }
  if (payload.hidden) {
    parts.push('H:true');
  }
  return `WIFI:${parts.join(';')};;`;
}

/** vCard 3.0 — broadest scanner support (iOS Camera, Android, etc.) */
export function encodeVCard(payload: VCardPayload): string {
  if (!payload.firstName && !payload.lastName) {
    throw new Error('At least one name field is required');
  }
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];
  const last = escapeVCardValue(payload.lastName ?? '');
  const first = escapeVCardValue(payload.firstName ?? '');
  lines.push(`N:${last};${first};;;`);
  lines.push(`FN:${escapeVCardValue(`${payload.firstName ?? ''} ${payload.lastName ?? ''}`.trim())}`);
  if (payload.organization) lines.push(`ORG:${escapeVCardValue(payload.organization)}`);
  if (payload.title) lines.push(`TITLE:${escapeVCardValue(payload.title)}`);
  if (payload.phone) lines.push(`TEL;TYPE=CELL:${escapeVCardValue(payload.phone)}`);
  if (payload.email) lines.push(`EMAIL:${escapeVCardValue(payload.email)}`);
  if (payload.url) lines.push(`URL:${escapeVCardValue(payload.url)}`);
  if (payload.address) {
    // ADR;TYPE=HOME:;;<street>;;;;
    lines.push(`ADR;TYPE=HOME:;;${escapeVCardValue(payload.address)};;;;`);
  }
  if (payload.note) lines.push(`NOTE:${escapeVCardValue(payload.note)}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

export function encodeEmail(payload: EmailPayload): string {
  if (!payload.to) throw new Error('Email address is required');
  const params: string[] = [];
  if (payload.subject) params.push(`subject=${encodeURIComponent(payload.subject)}`);
  if (payload.body) params.push(`body=${encodeURIComponent(payload.body)}`);
  const query = params.length ? `?${params.join('&')}` : '';
  return `mailto:${payload.to}${query}`;
}

export function encodePhone(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Phone number is required');
  // Strip everything except digits, +, *, #, and ,/; (DTMF pause chars)
  const cleaned = trimmed.replace(/[^\d+*#,;]/g, '');
  return `tel:${cleaned}`;
}

export function encodeSms(payload: SmsPayload): string {
  if (!payload.number) throw new Error('Phone number is required');
  const cleaned = payload.number.replace(/[^\d+*#]/g, '');
  if (payload.message) {
    return `SMSTO:${cleaned}:${payload.message}`;
  }
  return `sms:${cleaned}`;
}

/** Single dispatcher used everywhere the app needs the encoded string. */
export function encode(content: QRContent): string {
  switch (content.type) {
    case 'url':
      return encodeUrl(content.value);
    case 'text':
      return encodeText(content.value);
    case 'wifi':
      return encodeWifi(content.value);
    case 'vcard':
      return encodeVCard(content.value);
    case 'email':
      return encodeEmail(content.value);
    case 'phone':
      return encodePhone(content.value);
    case 'sms':
      return encodeSms(content.value);
  }
}

/**
 * Best-effort label for showing a generated/scanned QR in lists.
 * Truncated to ~40 chars.
 */
export function describe(content: QRContent): string {
  const trim = (s: string) => (s.length > 40 ? `${s.slice(0, 37)}…` : s);
  switch (content.type) {
    case 'url':
      return trim(content.value);
    case 'text':
      return trim(content.value);
    case 'wifi':
      return `Wi-Fi: ${content.value.ssid}`;
    case 'vcard': {
      const v = content.value;
      const name = `${v.firstName ?? ''} ${v.lastName ?? ''}`.trim();
      return name || v.organization || 'Contact';
    }
    case 'email':
      return content.value.to;
    case 'phone':
      return content.value;
    case 'sms':
      return content.value.number;
  }
}
