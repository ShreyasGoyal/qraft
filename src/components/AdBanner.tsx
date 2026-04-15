import { View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { bannerAdUnitId } from '@/lib/ads';
import { useProStatus } from '@/lib/useProStatus';

/**
 * Renders an AdMob banner unless the user is Pro. Designed to be dropped at
 * the bottom of any tab screen — fixed height for layout stability.
 */
export function AdBanner() {
  const { isPro } = useProStatus();
  if (isPro) return null;
  return (
    <View style={{ alignItems: 'center', paddingVertical: 4 }}>
      <BannerAd
        unitId={bannerAdUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: false }}
      />
    </View>
  );
}
