import { create } from 'zustand';
import type { Preset } from '@/lib/qr/types';
import { getJSON, setJSON } from './mmkv';

const KEY = 'presets.v1';

function load(): Preset[] {
  return getJSON<Preset[]>(KEY, []);
}

function persist(list: Preset[]): void {
  setJSON(KEY, list);
}

type PresetStore = {
  presets: Preset[];
  save: (preset: Omit<Preset, 'id' | 'createdAt'>) => Preset;
  remove: (id: string) => void;
};

export const usePresets = create<PresetStore>((set, get) => ({
  presets: load(),
  save: (preset) => {
    const created: Preset = {
      ...preset,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
    };
    const next = [created, ...get().presets];
    persist(next);
    set({ presets: next });
    return created;
  },
  remove: (id) => {
    const next = get().presets.filter((p) => p.id !== id);
    persist(next);
    set({ presets: next });
  },
}));
