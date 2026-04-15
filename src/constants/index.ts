import Constants from 'expo-constants';

export * from './qrTypes';

export const APP_NAME = 'qraft';
export const APP_TAGLINE = 'Fancy QR codes, instantly';

/** RevenueCat entitlement identifier — all Pro feature gates check this. */
export const PRO_ENTITLEMENT = 'pro';

/** Watermark text shown on free-tier styled QRs. */
export const FREE_WATERMARK = 'Made with qraft';

/** History entries visible on free tier (Pro is unlimited). */
export const FREE_HISTORY_LIMIT = 5;

/** Interstitial pacing — never shown more often than this. */
export const INTERSTITIAL_MIN_INTERVAL_MS = 90_000;

/** Number of generations before the first interstitial is even considered. */
export const INTERSTITIAL_FIRST_AFTER = 3;

type ExtraConfig = {
  revenueCat?: { iosApiKey?: string; androidApiKey?: string; entitlement?: string };
  admob?: {
    bannerIos?: string;
    bannerAndroid?: string;
    interstitialIos?: string;
    interstitialAndroid?: string;
  };
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExtraConfig;

export const REVENUE_CAT = {
  iosApiKey: extra.revenueCat?.iosApiKey ?? '',
  androidApiKey: extra.revenueCat?.androidApiKey ?? '',
  entitlement: extra.revenueCat?.entitlement ?? PRO_ENTITLEMENT,
};

export const ADMOB = {
  bannerIos: extra.admob?.bannerIos ?? '',
  bannerAndroid: extra.admob?.bannerAndroid ?? '',
  interstitialIos: extra.admob?.interstitialIos ?? '',
  interstitialAndroid: extra.admob?.interstitialAndroid ?? '',
};
