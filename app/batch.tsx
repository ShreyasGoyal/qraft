import { useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, useTheme } from '@/theme';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { ProBadge } from '@/components/ProBadge';
import { QRPreview, type QRPreviewHandle } from '@/components/QRPreview';
import { useProStatus } from '@/lib/useProStatus';
import { DEFAULT_STYLE, type QRConfig } from '@/lib/qr/types';
import { encode } from '@/lib/qr/encoders';
import { captureToPng } from '@/lib/export/png';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function BatchScreen() {
  const theme = useTheme();
  const { isPro } = useProStatus();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const lines = useMemo(
    () => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
    [text],
  );
  const valid = lines.filter((l) => {
    try {
      // Treat each line as URL/text — encode just to validate.
      encode({ type: 'url', value: l });
      return true;
    } catch {
      return false;
    }
  });

  const refs = useRef<Record<number, QRPreviewHandle | null>>({});

  if (!isPro) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, padding: spacing.lg, gap: spacing.lg }}>
        <Stack.Screen options={{ title: 'Batch generate' }} />
        <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
          <Ionicons name="lock-closed" size={36} color={theme.brand} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text style={[typography.heading, { color: theme.text }]}>Batch is a Pro feature</Text>
            <ProBadge />
          </View>
          <Text style={[typography.body, { color: theme.textMuted, textAlign: 'center' }]}>
            Paste a list of URLs or text and export them all at once as PNGs.
          </Text>
          <Button title="See Pro" onPress={() => router.push('/pro' as const)} fullWidth />
        </Card>
      </View>
    );
  }

  async function exportAll() {
    if (valid.length === 0) return;
    setBusy(true);
    try {
      const dir = `${FileSystem.cacheDirectory}qraft-batch-${Date.now()}/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const created: string[] = [];
      for (let i = 0; i < valid.length; i++) {
        const handle = refs.current[i];
        if (!handle) continue;
        const tmp = await captureToPng(handle.captureRef);
        const dest = `${dir}qr-${String(i + 1).padStart(3, '0')}.png`;
        await FileSystem.copyAsync({ from: tmp, to: dest });
        created.push(dest);
      }
      // Share the most recent file as a quick acknowledgement; a proper zip
      // step (react-native-zip-archive) can be added when the bundler picks
      // up the dev-client.
      if (created[0] && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(created[0], { mimeType: 'image/png' });
      }
      Alert.alert('Exported', `${created.length} QR codes saved to app cache.`);
    } catch (err) {
      Alert.alert('Batch export failed', String((err as Error).message ?? err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Stack.Screen options={{ title: 'Batch generate' }} />
      <FlatList
        data={valid}
        keyExtractor={(_, i) => `${i}`}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
            <Card style={{ gap: spacing.sm }}>
              <Text style={[typography.heading, { color: theme.text }]}>Paste list</Text>
              <Text style={[typography.caption, { color: theme.textMuted }]}>
                One URL or piece of text per line. {valid.length} valid of {lines.length}.
              </Text>
              <Input
                multiline
                placeholder="https://example.com/page-1&#10;https://example.com/page-2"
                value={text}
                onChangeText={setText}
                style={{ minHeight: 140, textAlignVertical: 'top' }}
              />
            </Card>
            <Button
              title={`Export ${valid.length} as PNG`}
              onPress={exportAll}
              disabled={valid.length === 0 || busy}
              loading={busy}
              fullWidth
            />
          </View>
        }
        renderItem={({ item, index }) => {
          const config: QRConfig = {
            content: { type: 'url', value: item },
            style: DEFAULT_STYLE,
            frame: 'none',
          };
          return (
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ width: 64, height: 64 }}>
                <QRPreview
                  ref={(r) => {
                    refs.current[index] = r;
                  }}
                  config={config}
                  size={56}
                  showWatermark={false}
                />
              </View>
              <Text style={[typography.body, { color: theme.text, flex: 1 }]} numberOfLines={2}>
                {item}
              </Text>
            </Card>
          );
        }}
      />
    </View>
  );
}
