import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { ProBadge } from '@/components/ProBadge';
import { AdBanner } from '@/components/AdBanner';
import { spacing, typography, useTheme } from '@/theme';
import { useProStatus } from '@/lib/useProStatus';
import { restorePurchases } from '@/lib/purchases';
import { APP_NAME } from '@/constants';

export default function SettingsScreen() {
  const theme = useTheme();
  const { isPro } = useProStatus();

  async function onRestore() {
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored.');
    } catch (err) {
      Alert.alert('Could not restore', String((err as Error).message ?? err));
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={[typography.display, { color: theme.text }]}>Settings</Text>

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text style={[typography.heading, { color: theme.text }]}>{APP_NAME}</Text>
            {isPro ? <ProBadge size="md" /> : null}
          </View>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            {isPro ? 'Thanks for supporting qraft!' : 'You are on the free plan.'}
          </Text>
          {!isPro ? (
            <Button title="Upgrade to Pro" onPress={() => router.push('/pro' as const)} />
          ) : null}
          <Pressable onPress={onRestore} style={{ alignSelf: 'flex-start', paddingVertical: spacing.xs }}>
            <Text style={[typography.bodyStrong, { color: theme.brand }]}>Restore purchases</Text>
          </Pressable>
        </Card>

        <Card style={{ gap: spacing.md }}>
          <Text style={[typography.heading, { color: theme.text }]}>About</Text>
          <Row icon="document-text-outline" label="Privacy policy" onPress={() => Linking.openURL('https://qraft.app/privacy')} />
          <Row icon="receipt-outline" label="Terms of service" onPress={() => Linking.openURL('https://qraft.app/terms')} />
          <Row icon="mail-outline" label="Contact support" onPress={() => Linking.openURL('mailto:support@qraft.app')} />
        </Card>

        <Card>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            v{Constants.expoConfig?.version ?? '0.0.0'}
          </Text>
        </Card>
      </ScrollView>
      <AdBanner />
    </View>
  );
}

function Row({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <Ionicons name={icon} size={20} color={theme.text} />
      <Text style={[typography.body, { color: theme.text, flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
    </Pressable>
  );
}
