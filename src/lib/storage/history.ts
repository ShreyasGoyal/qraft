import { create } from 'zustand';
import type { HistoryEntry, QRConfig } from '@/lib/qr/types';
import { encode } from '@/lib/qr/encoders';
import { getJSON, setJSON } from './mmkv';

const KEY = 'history.v1';
const MAX_ENTRIES = 500;

function load(): HistoryEntry[] {
  return getJSON<HistoryEntry[]>(KEY, []);
}

function persist(entries: HistoryEntry[]): void {
  setJSON(KEY, entries.slice(0, MAX_ENTRIES));
}

type HistoryStore = {
  entries: HistoryEntry[];
  add: (config: QRConfig, source: HistoryEntry['source']) => HistoryEntry;
  remove: (id: string) => void;
  clear: () => void;
};

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useHistory = create<HistoryStore>((set, get) => ({
  entries: load(),
  add: (config, source) => {
    const entry: HistoryEntry = {
      id: makeId(),
      createdAt: Date.now(),
      encoded: encode(config.content),
      config,
      source,
    };
    const next = [entry, ...get().entries].slice(0, MAX_ENTRIES);
    persist(next);
    set({ entries: next });
    return entry;
  },
  remove: (id) => {
    const next = get().entries.filter((e) => e.id !== id);
    persist(next);
    set({ entries: next });
  },
  clear: () => {
    persist([]);
    set({ entries: [] });
  },
}));
