import { MMKV } from 'react-native-mmkv';

/**
 * Single shared MMKV instance for all client-side persistence.
 * MMKV is sync and fast — no caching layer needed on top.
 */
export const storage = new MMKV({ id: 'qraft.v1' });

export function getJSON<T>(key: string, fallback: T): T {
  const raw = storage.getString(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setJSON<T>(key: string, value: T): void {
  storage.set(key, JSON.stringify(value));
}
