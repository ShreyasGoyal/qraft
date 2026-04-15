import { Platform } from 'react-native';
import mobileAds, {
  BannerAdSize,
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { ADMOB, INTERSTITIAL_FIRST_AFTER, INTERSTITIAL_MIN_INTERVAL_MS } from '@/constants';

let initialized = false;

export async function initAds(): Promise<void> {
  if (initialized) return;
  await mobileAds().initialize();
  initialized = true;
}

function adUnit(prod: string | undefined, testId: string): string {
  if (__DEV__ || !prod) return testId;
  return prod;
}

export const bannerAdUnitId = adUnit(
  Platform.OS === 'ios' ? ADMOB.bannerIos : ADMOB.bannerAndroid,
  TestIds.BANNER,
);

const interstitialAdUnitId = adUnit(
  Platform.OS === 'ios' ? ADMOB.interstitialIos : ADMOB.interstitialAndroid,
  TestIds.INTERSTITIAL,
);

export { BannerAdSize };

/**
 * Lazy interstitial helper. Tracks generation count + last-shown time so the
 * user is never spammed (max 1 per 90s, never before the 4th generation).
 */
class InterstitialManager {
  private ad: InterstitialAd | null = null;
  private loading = false;
  private lastShownAt = 0;
  private generationsSinceLast = 0;

  private ensureLoaded(): void {
    if (this.ad || this.loading) return;
    this.loading = true;
    const ad = InterstitialAd.createForAdRequest(interstitialAdUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });
    ad.addAdEventListener(AdEventType.LOADED, () => {
      this.ad = ad;
      this.loading = false;
    });
    ad.addAdEventListener(AdEventType.ERROR, (err) => {
      if (__DEV__) console.warn('[ads] interstitial error', err);
      this.ad = null;
      this.loading = false;
    });
    ad.addAdEventListener(AdEventType.CLOSED, () => {
      this.ad = null; // a loaded interstitial can only be shown once
      this.ensureLoaded();
    });
    ad.load();
  }

  /**
   * Increment generation counter and maybe show an interstitial.
   * Returns true if an ad was shown.
   */
  maybeShow(isPro: boolean): boolean {
    if (isPro) return false;
    this.generationsSinceLast += 1;
    this.ensureLoaded();

    if (this.generationsSinceLast < INTERSTITIAL_FIRST_AFTER) return false;
    if (Date.now() - this.lastShownAt < INTERSTITIAL_MIN_INTERVAL_MS) return false;
    if (!this.ad) return false;

    try {
      this.ad.show();
      this.lastShownAt = Date.now();
      this.generationsSinceLast = 0;
      return true;
    } catch (err) {
      if (__DEV__) console.warn('[ads] interstitial show failed', err);
      return false;
    }
  }

  prewarm(isPro: boolean): void {
    if (isPro) return;
    this.ensureLoaded();
  }
}

export const interstitial = new InterstitialManager();
