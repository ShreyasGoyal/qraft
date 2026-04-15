import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import { AdBanner } from '@/components/AdBanner';
import { ProBadge } from '@/components/ProBadge';
import { useProStatus } from '@/lib/useProStatus';
import { QR_TYPES } from '@/constants';
import { spacing, typography, useTheme } from '@/theme';
import { interstitial } from '@/lib/ads';
import { useEffect } from 'react';

export default function GenerateScreen() {
  const theme = useTheme();
  const { isPro } = useProStatus();

  useEffect(() => {
    interstitial.prewarm(isPro);
  }, [isPro]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl }}>
        <View style={{ gap: spacing.xs }}>
          <Text style={[typography.display, { color: theme.text }]}>Create</Text>
          <Text style={[typography.body, { color: theme.textMuted }]}>
            Pick a content type to start.
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {QR_TYPES.map((t) => (
            <Pressable
              key={t.type}
              onPress={() => router.push(`/editor/${t.type}` as const)}
              style={{ flexBasis: '47%', flexGrow: 1 }}
              accessibilityRole="button"
              accessibilityLabel={`Create a ${t.label} QR code`}>
              <Card style={{ gap: spacing.sm }}>
                <Ionicons name={t.icon as never} color={theme.brand} size={28} />
                <Text style={[typography.heading, { color: theme.text }]}>{t.label}</Text>
                <Text style={[typography.caption, { color: theme.textMuted }]}>{t.description}</Text>
              </Card>
            </Pressable>
          ))}
        </View>

        {!isPro ? (
          <Pressable onPress={() => router.push('/pro' as const)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: theme.surfaceAlt }}>
              <Ionicons name="sparkles" color={theme.brand} size={24} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Text style={[typography.heading, { color: theme.text }]}>Go Pro</Text>
                  <ProBadge />
                </View>
                <Text style={[typography.caption, { color: theme.textMuted }]}>
                  Vector export, batch, frames, no ads.
                </Text>
              </View>
              <Ionicons name="chevron-forward" color={theme.textMuted} size={20} />
            </Card>
          </Pressable>
        ) : null}

        <Pressable onPress={() => router.push('/batch' as const)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Ionicons name="layers-outline" color={theme.text} size={24} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Text style={[typography.heading, { color: theme.text }]}>Batch generate</Text>
                {!isPro ? <ProBadge /> : null}
              </View>
              <Text style={[typography.caption, { color: theme.textMuted }]}>
                Paste a list of URLs and export them all at once.
              </Text>
            </View>
            <Ionicons name="chevron-forward" color={theme.textMuted} size={20} />
          </Card>
        </Pressable>
      </ScrollView>
      <AdBanner />
    </View>
  );
}
