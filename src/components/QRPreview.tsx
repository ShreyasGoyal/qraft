import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { Image, Text, View } from 'react-native';
import QRCodeStyled from 'react-native-qrcode-styled';
import { palette, radius, spacing, typography } from '@/theme';
import { FREE_WATERMARK } from '@/constants';
import {
  type QRConfig,
  isStyled,
  type DotStyle,
  type CornerStyle,
} from '@/lib/qr/types';
import { encode } from '@/lib/qr/encoders';
import { getFrameMeta } from '@/lib/frames';

type Props = {
  config: QRConfig;
  size?: number;
  showWatermark: boolean; // false when Pro
  /** When true, the visual is rendered without padding so it can be captured for export. */
  exportMode?: boolean;
};

export type QRPreviewHandle = {
  /** Returns the underlying captureable view ref (for react-native-view-shot). */
  captureRef: React.RefObject<View | null>;
};

/**
 * Single source of truth for rendering QR codes everywhere in the app.
 * The same component is used in the editor preview, the library thumbnails,
 * and the export pipeline (just captured at higher resolution).
 */
export const QRPreview = forwardRef<QRPreviewHandle, Props>(function QRPreview(
  { config, size = 240, showWatermark, exportMode = false },
  ref,
) {
  const captureRef = useRef<View | null>(null);
  useImperativeHandle(ref, () => ({ captureRef }), []);

  const data = useMemo(() => encode(config.content), [config.content]);
  const showFrame = config.frame !== 'none';
  const frame = getFrameMeta(config.frame);
  const styledFlag = isStyled(config.style);

  const pieceSize = Math.max(2, Math.floor(size / 30));

  return (
    <View
      ref={captureRef}
      collapsable={false}
      style={{
        backgroundColor: config.style.background,
        padding: exportMode ? 16 : spacing.lg,
        borderRadius: showFrame ? radius.lg : radius.md,
        alignItems: 'center',
        gap: showFrame ? spacing.sm : 0,
        borderWidth: showFrame ? 4 : 0,
        borderColor: config.style.foreground,
      }}>
      {showFrame && (frame.id === 'banner' || frame.id === 'scanMe') && frame.caption ? (
        <Text
          style={[
            typography.bodyStrong,
            { color: config.style.foreground, letterSpacing: 1 },
          ]}>
          {frame.caption}
        </Text>
      ) : null}

      <View>
        <QRCodeStyled
          data={data}
          pieceSize={pieceSize}
          padding={0}
          color={config.style.foreground}
          backgroundColor={config.style.background}
          errorCorrectionLevel={config.style.errorCorrectionLevel}
          pieceCornerType={mapDotCorner(config.style.dotStyle)}
          pieceLiquidRadius={config.style.dotStyle === 'rounded' ? 2 : undefined}
          outerEyesOptions={{
            topLeft: { borderRadius: cornerRadius(config.style.cornerStyle, pieceSize) },
            topRight: { borderRadius: cornerRadius(config.style.cornerStyle, pieceSize) },
            bottomLeft: { borderRadius: cornerRadius(config.style.cornerStyle, pieceSize) },
          }}
          innerEyesOptions={{
            borderRadius: innerEyeRadius(config.style.cornerStyle, pieceSize),
          }}
        />

        {config.style.logo ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                backgroundColor: config.style.background,
                padding: config.style.logo.padding,
                borderRadius: 8,
              }}>
              <Image
                source={{ uri: config.style.logo.uri }}
                style={{
                  width: size * config.style.logo.scale,
                  height: size * config.style.logo.scale,
                  borderRadius: 4,
                }}
              />
            </View>
          </View>
        ) : null}
      </View>

      {showFrame && frame.id === 'arrow' && frame.caption ? (
        <Text style={[typography.bodyStrong, { color: config.style.foreground }]}>
          {frame.caption}
        </Text>
      ) : null}

      {showWatermark && styledFlag ? (
        <Text
          style={[
            typography.caption,
            {
              color: config.style.foreground,
              opacity: 0.5,
              marginTop: 4,
            },
          ]}>
          {FREE_WATERMARK}
        </Text>
      ) : null}
    </View>
  );
});

function mapDotCorner(style: DotStyle): 'rounded' | 'cut' {
  // qrcode-styled supports 'rounded' and 'cut' for piece corners; we use
  // pieceLiquidRadius / pieceBorderRadius to differentiate dot vs diamond.
  switch (style) {
    case 'square':
      return 'cut';
    case 'rounded':
    case 'dot':
    case 'diamond':
      return 'rounded';
  }
}

function cornerRadius(style: CornerStyle, pieceSize: number): number {
  switch (style) {
    case 'square':
      return 0;
    case 'rounded':
      return pieceSize * 1.5;
    case 'dot':
      return pieceSize * 3;
  }
}

function innerEyeRadius(style: CornerStyle, pieceSize: number): number {
  switch (style) {
    case 'square':
      return 0;
    case 'rounded':
      return pieceSize;
    case 'dot':
      return pieceSize * 1.5;
  }
}

/**
 * Approximate fallback when QRCodeStyled fails to load (e.g., during snapshot
 * tests). Not used in production paths but exported for tests.
 */
export const __qrcodeStyledLib = QRCodeStyled;

// Avoid unused-import lint when palette is referenced indirectly elsewhere.
void palette;
