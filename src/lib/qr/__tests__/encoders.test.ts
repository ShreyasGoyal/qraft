import {
  encodeEmail,
  encodePhone,
  encodeSms,
  encodeUrl,
  encodeVCard,
  encodeWifi,
} from '../encoders';
import { decode } from '../decode';

describe('encodeUrl', () => {
  it('keeps an explicit scheme', () => {
    expect(encodeUrl('https://example.com')).toBe('https://example.com');
    expect(encodeUrl('http://example.com')).toBe('http://example.com');
  });
  it('prepends https:// when no scheme is present', () => {
    expect(encodeUrl('example.com')).toBe('https://example.com');
  });
  it('throws on empty', () => {
    expect(() => encodeUrl('')).toThrow();
  });
});

describe('encodeWifi', () => {
  it('formats WPA networks', () => {
    expect(
      encodeWifi({ ssid: 'MyNetwork', password: 'hunter2', auth: 'WPA' }),
    ).toBe('WIFI:T:WPA;S:MyNetwork;P:hunter2;;');
  });
  it('escapes special characters in ssid and password', () => {
    expect(
      encodeWifi({ ssid: 'My;Net"', password: 'p\\ss;w0rd', auth: 'WPA' }),
    ).toBe('WIFI:T:WPA;S:My\\;Net\\";P:p\\\\ss\\;w0rd;;');
  });
  it('omits password for open networks', () => {
    expect(encodeWifi({ ssid: 'Free', password: '', auth: 'nopass' })).toBe(
      'WIFI:T:nopass;S:Free;;',
    );
  });
  it('marks hidden networks', () => {
    expect(
      encodeWifi({ ssid: 'h', password: 'p', auth: 'WPA', hidden: true }),
    ).toBe('WIFI:T:WPA;S:h;P:p;H:true;;');
  });
});

describe('encodeVCard', () => {
  it('includes mandatory fields', () => {
    const out = encodeVCard({ firstName: 'Ada', lastName: 'Lovelace' });
    expect(out).toContain('BEGIN:VCARD');
    expect(out).toContain('VERSION:3.0');
    expect(out).toContain('N:Lovelace;Ada;;;');
    expect(out).toContain('FN:Ada Lovelace');
    expect(out).toContain('END:VCARD');
  });
  it('escapes commas and semicolons', () => {
    const out = encodeVCard({
      firstName: 'A',
      lastName: 'B',
      organization: 'Acme; Co, Ltd',
    });
    expect(out).toContain('ORG:Acme\\; Co\\, Ltd');
  });
});

describe('encodeEmail', () => {
  it('produces a mailto link with subject and body', () => {
    expect(
      encodeEmail({ to: 'a@b.com', subject: 'hi', body: 'hello world' }),
    ).toBe('mailto:a@b.com?subject=hi&body=hello%20world');
  });
});

describe('encodePhone', () => {
  it('strips whitespace and formatting', () => {
    expect(encodePhone('+1 (415) 555-1212')).toBe('tel:+14155551212');
  });
});

describe('encodeSms', () => {
  it('uses SMSTO format with message', () => {
    expect(encodeSms({ number: '+15551234', message: 'hi' })).toBe(
      'SMSTO:+15551234:hi',
    );
  });
  it('falls back to sms: scheme without message', () => {
    expect(encodeSms({ number: '5551234' })).toBe('sms:5551234');
  });
});

describe('decode round-trip', () => {
  it('round-trips a URL', () => {
    expect(decode(encodeUrl('https://example.com'))).toEqual({
      type: 'url',
      value: 'https://example.com',
    });
  });
  it('round-trips a WiFi payload', () => {
    const encoded = encodeWifi({
      ssid: 'My;Net',
      password: 'p\\ss',
      auth: 'WPA',
      hidden: true,
    });
    expect(decode(encoded)).toEqual({
      type: 'wifi',
      value: {
        ssid: 'My;Net',
        password: 'p\\ss',
        auth: 'WPA',
        hidden: true,
      },
    });
  });
});
