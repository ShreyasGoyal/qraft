import type { QRContentType } from '@/constants/qrTypes';

export type WifiAuth = 'WPA' | 'WEP' | 'nopass';

export type WifiPayload = {
  ssid: string;
  password: string;
  auth: WifiAuth;
  hidden?: boolean;
};

export type VCardPayload = {
  firstName: string;
  lastName: string;
  organization?: string;
  title?: string;
  phone?: string;
  email?: string;
  url?: string;
  address?: string;
  note?: string;
};

export type EmailPayload = {
  to: string;
  subject?: string;
  body?: string;
};

export type SmsPayload = {
  number: string;
  message?: string;
};

export type QRContent =
  | { type: 'url'; value: string }
  | { type: 'text'; value: string }
  | { type: 'wifi'; value: WifiPayload }
  | { type: 'vcard'; value: VCardPayload }
  | { type: 'email'; value: EmailPayload }
  | { type: 'phone'; value: string }
  | { type: 'sms'; value: SmsPayload };

export type DotStyle = 'square' | 'rounded' | 'dot' | 'diamond';
export type CornerStyle = 'square' | 'rounded' | 'dot';

export type LogoOverlay = {
  uri: string;
  scale: number; // 0..0.3 — fraction of QR size
  padding: number; // px white pad
};

export type QRStyle = {
  foreground: string;
  background: string;
  dotStyle: DotStyle;
  cornerStyle: CornerStyle;
  logo?: LogoOverlay;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
};

export type FrameTemplate =
  | 'none'
  | 'scanMe'
  | 'arrow'
  | 'roundedPlate'
  | 'banner';

export type QRConfig = {
  content: QRContent;
  style: QRStyle;
  frame: FrameTemplate;
};

export type HistoryEntry = {
  id: string;
  createdAt: number;
  encoded: string;
  config: QRConfig;
  source: 'generate' | 'scan';
};

export type Preset = {
  id: string;
  name: string;
  style: QRStyle;
  frame: FrameTemplate;
  createdAt: number;
};

export const DEFAULT_STYLE: QRStyle = {
  foreground: '#0B0B0F',
  background: '#FFFFFF',
  dotStyle: 'square',
  cornerStyle: 'square',
  errorCorrectionLevel: 'M',
};

export function isStyled(style: QRStyle): boolean {
  return (
    style.foreground.toLowerCase() !== DEFAULT_STYLE.foreground.toLowerCase() ||
    style.background.toLowerCase() !== DEFAULT_STYLE.background.toLowerCase() ||
    style.dotStyle !== DEFAULT_STYLE.dotStyle ||
    style.cornerStyle !== DEFAULT_STYLE.cornerStyle ||
    style.logo !== undefined
  );
}

export type { QRContentType };
