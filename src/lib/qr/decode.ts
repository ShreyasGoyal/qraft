import type { QRContent, WifiAuth } from './types';

/**
 * Best-effort decoder for the formats we encode. Used by the scan screen to
 * present typed actions ("Connect to Wi-Fi", "Add contact", "Open URL").
 * Falls back to plain text when no specific format is recognised.
 */
export function decode(raw: string): QRContent {
  const text = raw.trim();

  // mailto:
  if (/^mailto:/i.test(text)) {
    const url = new URL(text);
    return {
      type: 'email',
      value: {
        to: url.pathname,
        subject: url.searchParams.get('subject') ?? undefined,
        body: url.searchParams.get('body') ?? undefined,
      },
    };
  }

  // tel:
  if (/^tel:/i.test(text)) {
    return { type: 'phone', value: text.replace(/^tel:/i, '') };
  }

  // SMSTO:<number>:<body>  or  sms:<number>?body=<body>
  if (/^smsto:/i.test(text)) {
    const rest = text.replace(/^smsto:/i, '');
    const idx = rest.indexOf(':');
    if (idx === -1) return { type: 'sms', value: { number: rest } };
    return {
      type: 'sms',
      value: { number: rest.slice(0, idx), message: rest.slice(idx + 1) },
    };
  }
  if (/^sms:/i.test(text)) {
    const url = new URL(text);
    return {
      type: 'sms',
      value: {
        number: url.pathname,
        message: url.searchParams.get('body') ?? undefined,
      },
    };
  }

  // WIFI:T:<auth>;S:<ssid>;P:<pass>;H:<true|false>;;
  if (/^wifi:/i.test(text)) {
    const body = text.replace(/^wifi:/i, '').replace(/;;\s*$/, '');
    const fields = splitWifiFields(body);
    const auth = (fields.T ?? 'nopass') as WifiAuth;
    return {
      type: 'wifi',
      value: {
        ssid: fields.S ?? '',
        password: fields.P ?? '',
        auth,
        hidden: fields.H === 'true',
      },
    };
  }

  // vCard
  if (/^begin:vcard/i.test(text)) {
    const get = (key: string) =>
      text
        .split(/\r?\n/)
        .find((l) => l.toUpperCase().startsWith(`${key.toUpperCase()}:`))
        ?.slice(key.length + 1);
    const fn = get('FN') ?? '';
    const [firstName = '', lastName = ''] = fn.split(' ');
    return {
      type: 'vcard',
      value: {
        firstName,
        lastName,
        organization: get('ORG'),
        title: get('TITLE'),
        phone: get('TEL;TYPE=CELL') ?? get('TEL'),
        email: get('EMAIL'),
        url: get('URL'),
        note: get('NOTE'),
      },
    };
  }

  // URL
  if (/^[a-z][a-z0-9+\-.]*:\/\//i.test(text)) {
    return { type: 'url', value: text };
  }

  return { type: 'text', value: text };
}

function splitWifiFields(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  let key = '';
  let value = '';
  let mode: 'key' | 'value' = 'key';
  while (i < body.length) {
    const ch = body[i];
    if (ch === '\\' && i + 1 < body.length) {
      // Escape sequence — copy next char literally
      if (mode === 'value') value += body[i + 1];
      else key += body[i + 1];
      i += 2;
      continue;
    }
    if (mode === 'key' && ch === ':') {
      mode = 'value';
      i += 1;
      continue;
    }
    if (mode === 'value' && ch === ';') {
      out[key] = value;
      key = '';
      value = '';
      mode = 'key';
      i += 1;
      continue;
    }
    if (mode === 'key') key += ch;
    else value += ch;
    i += 1;
  }
  if (key) out[key] = value;
  return out;
}
