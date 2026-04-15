import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  LOG_LEVEL,
  type PurchasesOffering,
} from 'react-native-purchases';
import { REVENUE_CAT } from '@/constants';

let initialized = false;

/**
 * Initialise RevenueCat. Safe to call multiple times.
 * On platforms without a configured key (e.g. web preview), this no-ops.
 */
export async function initPurchases(): Promise<void> {
  if (initialized) return;
  const apiKey =
    Platform.OS === 'ios' ? REVENUE_CAT.iosApiKey : REVENUE_CAT.androidApiKey;
  if (!apiKey) {
    if (__DEV__) {
      console.warn('[purchases] No RevenueCat API key configured for', Platform.OS);
    }
    return;
  }
  Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
  Purchases.configure({ apiKey });
  initialized = true;
}

export function isProActive(info: CustomerInfo | null | undefined): boolean {
  if (!info) return false;
  return info.entitlements.active[REVENUE_CAT.entitlement] != null;
}

export async function getOfferings(): Promise<PurchasesOffering | null> {
  if (!initialized) return null;
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!initialized) return null;
  return Purchases.getCustomerInfo();
}

export async function purchasePackage(
  pkg: Parameters<typeof Purchases.purchasePackage>[0],
): Promise<CustomerInfo | null> {
  if (!initialized) return null;
  const result = await Purchases.purchasePackage(pkg);
  return result.customerInfo;
}

export async function restorePurchases(): Promise<CustomerInfo | null> {
  if (!initialized) return null;
  return Purchases.restorePurchases();
}

export function onCustomerInfoUpdate(
  listener: (info: CustomerInfo) => void,
): () => void {
  Purchases.addCustomerInfoUpdateListener(listener);
  return () => {
    Purchases.removeCustomerInfoUpdateListener(listener);
  };
}
