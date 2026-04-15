import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, useTheme } from '@/theme';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ColorPicker } from '@/components/ColorPicker';
import { StylePicker } from '@/components/StylePicker';
import { LogoPicker } from '@/components/LogoPicker';
import { FramePicker } from '@/components/FramePicker';
import { EditorForm } from '@/components/EditorForm';
import { QRPreview, type QRPreviewHandle } from '@/components/QRPreview';
import { AdBanner } from '@/components/AdBanner';
import { ProBadge } from '@/components/ProBadge';
import { savePngToPhotos, sharePng } from '@/lib/export/png';
import { interstitial } from '@/lib/ads';
import { useProStatus } from '@/lib/useProStatus';
import { useHistory } from '@/lib/storage/history';
import { encode } from '@/lib/qr/encoders';
import {
  DEFAULT_STYLE,
  type QRConfig,
  type QRContent,
  type QRContentType,
} from '@/lib/qr/types';
import { getQRTypeMeta } from '@/constants/qrTypes';

function emptyContentFor(type: QRContentType): QRContent {
  switch (type) {
    case 'url':
      return { type: 'url', value: '' };
    case 'text':
      return { type: 'text', value: '' };
    case 'wifi':
      return { type: 'wifi', value: { ssid: '', password: '', auth: 'WPA' } };
    case 'vcard':
      return { type: 'vcard', value: { firstName: '', lastName: '' } };
    case 'email':
      return { type: 'email', value: { to: '' } };
    case 'phone':
      return { type: 'phone', value: '' };
    case 'sms':
      return { type: 'sms', value: { number: '' } };
  }
}

const VALID: readonly QRContentType[] = ['url', 'text', 'wifi', 'vcard', 'email', 'phone', 'sms'];

export default function EditorScreen() {
  const { type } = useLocalSearchParams<{ type: QRContentType }>();
  const theme = useTheme();
  const { isPro } = useProStatus();
  const addHistory = useHistory((s) => s.add);
  const previewRef = useRef<QRPreviewHandle>(null);

  const safeType: QRContentType = useMemo(
    () => (type && VALID.includes(type) ? type : 'url'),
    [type],
  );
  const meta = getQRTypeMeta(safeType);

  const [content, setContent] = useState<QRContent>(() => emptyContentFor(safeType));
  const [style, setStyle] = useState(DEFAULT_STYLE);
  const [frame, setFrame] = useState<QRConfig['frame']>('none');
  const [busy, setBusy] = useState<null | 'save' | 'share'>(null);

  // Bump error correction to H whenever a logo is present so it remains scannable.
  useEffect(() => {
    if (style.logo && style.errorCorrectionLevel !== 'H') {
      setStyle((s) => ({ ...s, errorCorrectionLevel: 'H' }));
    }
  }, [style.logo, style.errorCorrectionLevel]);

  const config: QRConfig = { content, style, frame };

  const canRender = useMemo(() => {
    try {
      const out = encode(content);
      return out.length > 0;
    } catch {
      return false;
    }
  }, [content]);

  async function onSave() {
    if (!canRender) return;
    setBusy('save');
    try {
      await savePngToPhotos(previewRef.current!.captureRef);
      addHistory(config, 'generate');
      interstitial.maybeShow(isPro);
      Alert.alert('Saved', 'Your QR code is in your photo library.');
    } catch (err) {
      Alert.alert('Could not save', String((err as Error).message ?? err));
    } finally {
      setBusy(null);
    }
  }

  async function onShare() {
    if (!canRender) return;
    setBusy('share');
    try {
      await sharePng(previewRef.current!.captureRef);
      addHistory(config, 'generate');
      interstitial.maybeShow(isPro);
    } catch (err) {
      Alert.alert('Could not share', String((err as Error).message ?? err));
    } finally {
      setBusy(null);
    }
  }

  function onUpsell() {
    router.push('/pro' as const);
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Stack.Screen options={{ title: meta.label }} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}>
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl }}
          keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center', gap: spacing.md }}>
            {canRender ? (
              <QRPreview ref={previewRef} config={config} size={240} showWatermark={!isPro} />
            ) : (
              <Card style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="qr-code-outline" size={48} color={theme.textMuted} />
                <Text style={[typography.caption, { color: theme.textMuted, marginTop: spacing.sm, textAlign: 'center' }]}>
                  Fill in {meta.label.toLowerCase()} details to preview
                </Text>
              </Card>
            )}
          </View>

          <Card style={{ gap: spacing.md }}>
            <Text style={[typography.heading, { color: theme.text }]}>Content</Text>
            <EditorForm type={safeType} content={content} onChange={setContent} />
          </Card>

          <Card style={{ gap: spacing.lg }}>
            <Text style={[typography.heading, { color: theme.text }]}>Style</Text>
            <ColorPicker
              label="Foreground"
              value={style.foreground}
              onChange={(c) => setStyle((s) => ({ ...s, foreground: c }))}
            />
            <ColorPicker
              label="Background"
              value={style.background}
              onChange={(c) => setStyle((s) => ({ ...s, background: c }))}
            />
            <StylePicker
              dotStyle={style.dotStyle}
              cornerStyle={style.cornerStyle}
              onDotChange={(dotStyle) => setStyle((s) => ({ ...s, dotStyle }))}
              onCornerChange={(cornerStyle) => setStyle((s) => ({ ...s, cornerStyle }))}
            />
            <LogoPicker value={style.logo} onChange={(logo) => setStyle((s) => ({ ...s, logo }))} />
          </Card>

          <Card style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Text style={[typography.heading, { color: theme.text }]}>Frame</Text>
              {!isPro ? <ProBadge /> : null}
            </View>
            <FramePicker
              value={frame}
              onChange={setFrame}
              isPro={isPro}
              onUpsell={onUpsell}
            />
          </Card>

          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Button
              title="Save to Photos"
              onPress={onSave}
              disabled={!canRender}
              loading={busy === 'save'}
              fullWidth
              iconLeft={<Ionicons name="download-outline" size={18} color="#fff" />}
              style={{ flex: 1 }}
            />
            <Button
              title="Share"
              variant="secondary"
              onPress={onShare}
              disabled={!canRender}
              loading={busy === 'share'}
              fullWidth
              iconLeft={<Ionicons name="share-outline" size={18} color={theme.text} />}
              style={{ flex: 1 }}
            />
          </View>

          {!isPro ? (
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="document-outline" size={20} color={theme.textMuted} />
              <Text style={[typography.caption, { color: theme.textMuted, flex: 1 }]}>
                SVG and PDF export are part of qraft Pro — perfect for print.
              </Text>
              <Button title="Pro" variant="primary" onPress={onUpsell} />
            </Card>
          ) : (
            <ProExportButtons
              previewRef={previewRef}
              filename={`qraft-${safeType}`}
              onExported={() => addHistory(config, 'generate')}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <AdBanner />
    </View>
  );
}

function ProExportButtons({
  previewRef,
  filename,
  onExported,
}: {
  previewRef: React.RefObject<QRPreviewHandle | null>;
  filename: string;
  onExported: () => void;
}) {
  const theme = useTheme();
  const [busy, setBusy] = useState<null | 'pdf'>(null);

  async function exportPdf() {
    setBusy('pdf');
    try {
      const { captureToPng } = await import('@/lib/export/png');
      const { buildPdf, sharePdf } = await import('@/lib/export/pdf');
      const pngUri = await captureToPng(previewRef.current!.captureRef);
      const { uri } = await buildPdf({ pngDataUri: pngUri, title: filename });
      await sharePdf(uri, `${filename}.pdf`);
      onExported();
    } catch (err) {
      Alert.alert('PDF export failed', String((err as Error).message ?? err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card style={{ gap: spacing.md }}>
      <Text style={[typography.heading, { color: theme.text }]}>Pro export</Text>
      <Button
        title="Export PDF"
        variant="secondary"
        onPress={exportPdf}
        loading={busy === 'pdf'}
        fullWidth
        iconLeft={<Ionicons name="document-text-outline" size={18} color={theme.text} />}
      />
      <Text style={[typography.caption, { color: theme.textMuted }]}>
        Tip: use Share above to send the raw PNG, or PDF for print-ready handoffs.
      </Text>
    </Card>
  );
}
