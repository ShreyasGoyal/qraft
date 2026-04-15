import type { FrameTemplate } from '@/lib/qr/types';

export type FrameMeta = {
  id: FrameTemplate;
  label: string;
  caption?: string;
};

/**
 * Lightweight frame metadata. The actual visual is composed in
 * `<QRPreview />` — frames here just describe the wrapper and a caption.
 */
export const FRAMES: readonly FrameMeta[] = [
  { id: 'none', label: 'None' },
  { id: 'scanMe', label: 'Scan Me', caption: 'SCAN ME' },
  { id: 'arrow', label: 'Arrow', caption: 'SCAN ME ↓' },
  { id: 'roundedPlate', label: 'Rounded Plate' },
  { id: 'banner', label: 'Banner', caption: 'Scan to learn more' },
] as const;

export function getFrameMeta(id: FrameTemplate): FrameMeta {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}
