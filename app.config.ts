import type { ExpoConfig, ConfigContext } from 'expo/config';

/**
 * Dynamic Expo config.
 * - Reads ad/RevenueCat keys from env so prod builds get prod values via EAS.
 * - Falls back to AdMob's official sample IDs in development.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const ANDROID_ADMOB_APP_ID =
    process.env.ANDROID_ADMOB_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713';
  const IOS_ADMOB_APP_ID =
    process.env.IOS_ADMOB_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511';

  return {
    ...config,
    name: 'qraft',
    slug: 'qraft',
    scheme: 'qraft',
    version: '0.1.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#0B0B0F',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'app.qraft.qrgenerator',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        NSCameraUsageDescription:
          'qraft needs camera access to scan QR codes.',
        NSPhotoLibraryAddUsageDescription:
          'qraft needs permission to save generated QR codes to your photo library.',
        NSPhotoLibraryUsageDescription:
          'qraft needs photo library access to use one of your images as the QR code logo.',
        NSUserTrackingUsageDescription:
          'Allow tracking to receive more relevant ads. This keeps qraft free.',
      },
    },
    android: {
      package: 'app.qraft.qrgenerator',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0B0B0F',
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: true,
      permissions: [
        'CAMERA',
        'READ_MEDIA_IMAGES',
        'WRITE_EXTERNAL_STORAGE',
        'com.google.android.gms.permission.AD_ID',
      ],
    },
    web: {
      favicon: './assets/favicon.png',
      bundler: 'metro',
    },
    plugins: [
      'expo-router',
      [
        'expo-camera',
        {
          cameraPermission: 'Allow qraft to access your camera to scan QR codes.',
        },
      ],
      [
        'expo-image-picker',
        {
          photosPermission:
            'Allow qraft to access your photos so you can use an image as the QR code logo.',
        },
      ],
      [
        'expo-media-library',
        {
          photosPermission: 'Allow qraft to save generated QR codes to your photo library.',
          savePhotosPermission: 'Allow qraft to save generated QR codes to your photo library.',
          isAccessMediaLocationEnabled: false,
        },
      ],
      [
        'expo-tracking-transparency',
        {
          userTrackingPermission:
            'Allow tracking to receive more relevant ads. This keeps qraft free.',
        },
      ],
      [
        'react-native-google-mobile-ads',
        {
          androidAppId: ANDROID_ADMOB_APP_ID,
          iosAppId: IOS_ADMOB_APP_ID,
          userTrackingUsageDescription:
            'Allow tracking to receive more relevant ads. This keeps qraft free.',
          skAdNetworkItems: [],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: process.env.EAS_PROJECT_ID,
      },
      revenueCat: {
        iosApiKey: process.env.RC_IOS_KEY ?? '',
        androidApiKey: process.env.RC_ANDROID_KEY ?? '',
        entitlement: 'pro',
      },
      admob: {
        bannerIos: process.env.IOS_ADMOB_BANNER_ID ?? '',
        bannerAndroid: process.env.ANDROID_ADMOB_BANNER_ID ?? '',
        interstitialIos: process.env.IOS_ADMOB_INTERSTITIAL_ID ?? '',
        interstitialAndroid: process.env.ANDROID_ADMOB_INTERSTITIAL_ID ?? '',
      },
    },
  };
};
