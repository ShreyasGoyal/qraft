import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, useTheme } from '@/theme';
import { Card } from '@/components/Card';
import { QRPreview } from '@/components/QRPreview';
import { ProBadge } from '@/components/ProBadge';
import { AdBanner } from '@/components/AdBanner';
import { Button } from '@/components/Button';
import { useHistory } from '@/lib/storage/history';
import { usePresets } from '@/lib/storage/presets';
import { useProStatus } from '@/lib/useProStatus';
import { describe } from '@/lib/qr/encoders';
import { FREE_HISTORY_LIMIT } from '@/constants';
import type { HistoryEntry } from '@/lib/qr/types';

export default function LibraryScreen() {
  const theme = useTheme();
  const { isPro } = useProStatus();
  const entries = useHistory((s) => s.entries);
  const removeEntry = useHistory((s) => s.remove);
  const clearHistory = useHistory((s) => s.clear);
  const presets = usePresets((s) => s.presets);
  const removePreset = usePresets((s) => s.remove);

  const visibleEntries = isPro ? entries : entries.slice(0, FREE_HISTORY_LIMIT);
  const hidden = entries.length - visibleEntries.length;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <FlatList
        data={visibleEntries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl }}
        ListHeaderComponent={
          <View style={{ gap: spacing.lg, marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={[typography.display, { color: theme.text }]}>Library</Text>
              {entries.length > 0 ? (
                <Pressable
                  onPress={() =>
                    Alert.alert('Clear history?', 'This cannot be undone.', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Clear', style: 'destructive', onPress: clearHistory },
                    ])
                  }>
                  <Text style={[typography.caption, { color: theme.danger }]}>Clear all</Text>
                </Pressable>
              ) : null}
            </View>

            {presets.length > 0 ? (
              <View style={{ gap: spacing.sm }}>
                <Text style={[typography.heading, { color: theme.text }]}>Presets</Text>
                {presets.map((p) => (
                  <Card
                    key={p.id}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    <Ionicons name="color-palette-outline" size={20} color={theme.brand} />
                    <Text style={[typography.body, { color: theme.text, flex: 1 }]}>{p.name}</Text>
                    <Pressable onPress={() => removePreset(p.id)}>
                      <Ionicons name="trash-outline" size={18} color={theme.textMuted} />
                    </Pressable>
                  </Card>
                ))}
              </View>
            ) : null}

            <Text style={[typography.heading, { color: theme.text }]}>History</Text>
          </View>
        }
        ListEmptyComponent={
          <Card style={{ alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="time-outline" size={32} color={theme.textMuted} />
            <Text style={[typography.body, { color: theme.textMuted, textAlign: 'center' }]}>
              QR codes you generate or scan will appear here.
            </Text>
          </Card>
        }
        renderItem={({ item }) => (
          <HistoryRow item={item} onDelete={() => removeEntry(item.id)} />
        )}
        ListFooterComponent={
          hidden > 0 ? (
            <Pressable onPress={() => router.push('/pro' as const)}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md }}>
                <Ionicons name="lock-closed" size={20} color={theme.brand} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <Text style={[typography.bodyStrong, { color: theme.text }]}>
                      {hidden} more in history
                    </Text>
                    <ProBadge />
                  </View>
                  <Text style={[typography.caption, { color: theme.textMuted }]}>
                    Unlock unlimited history with qraft Pro.
                  </Text>
                </View>
                <Button title="Pro" onPress={() => router.push('/pro' as const)} />
              </Card>
            </Pressable>
          ) : null
        }
      />
      <AdBanner />
    </View>
  );
}

function HistoryRow({ item, onDelete }: { item: HistoryEntry; onDelete: () => void }) {
  const theme = useTheme();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ width: 64, height: 64 }}>
        <QRPreview config={item.config} size={56} showWatermark={false} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: theme.text }]} numberOfLines={1}>
          {describe(item.config.content)}
        </Text>
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {item.source === 'scan' ? 'Scanned' : 'Created'} · {new Date(item.createdAt).toLocaleString()}
        </Text>
      </View>
      <Pressable onPress={onDelete} accessibilityLabel="Delete entry">
        <Ionicons name="trash-outline" size={18} color={theme.textMuted} />
      </Pressable>
    </Card>
  );
}
