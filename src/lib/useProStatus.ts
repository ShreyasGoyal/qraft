import { useEffect } from 'react';
import { create } from 'zustand';
import {
  getCustomerInfo,
  initPurchases,
  isProActive,
  onCustomerInfoUpdate,
} from './purchases';

type ProStore = {
  isPro: boolean;
  ready: boolean;
  setPro: (isPro: boolean) => void;
  setReady: (ready: boolean) => void;
};

const useProStore = create<ProStore>((set) => ({
  isPro: false,
  ready: false,
  setPro: (isPro) => set({ isPro }),
  setReady: (ready) => set({ ready }),
}));

/**
 * Mount once at the app root to initialize RevenueCat and keep Pro status in sync.
 * Other components should call `useProStatus()` to read the current value.
 */
export function useProvideProStatus(): void {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        await initPurchases();
        const info = await getCustomerInfo();
        if (cancelled) return;
        useProStore.getState().setPro(isProActive(info));
      } catch (err) {
        if (__DEV__) console.warn('[useProStatus] init failed', err);
      } finally {
        if (!cancelled) useProStore.getState().setReady(true);
      }

      unsubscribe = onCustomerInfoUpdate((info) => {
        useProStore.getState().setPro(isProActive(info));
      });
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);
}

export function useProStatus(): { isPro: boolean; ready: boolean } {
  return useProStore((s) => ({ isPro: s.isPro, ready: s.ready }));
}

/** For local testing / non-RC contexts. */
export function _setProForTesting(isPro: boolean): void {
  useProStore.getState().setPro(isPro);
}
