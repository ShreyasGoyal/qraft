import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';
import { spacing, typography, useTheme, radius } from '@/theme';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { ProBadge } from '@/components/ProBadge';
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
} from '@/lib/purchases';
import { useProStatus } from '@/lib/useProStatus';

const FEATURES = [
  { icon: 'sparkles', label: 'No ads' },
  { icon: 'document-text-outline', label: 'SVG & PDF export — print-ready' },
  { icon: 'layers-outline', label: 'Batch generate' },
  { icon: 'color-palette-outline', label: 'Save unlimited brand presets' },
  { icon: 'albums-outline', label: 'Unlimited history' },
  { icon: 'pricetag-outline', label: 'Frame templates ("Scan Me", banners)' },
  { icon: 'shield-checkmark-outline', label: 'No watermark' },
] as const;

export default function ProScreen() {
  const theme = useTheme();
  const { isPro } = useProStatus();
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getOfferings()
      .then((o) => {
        setOffering(o);
        const annual = o?.annual ?? o?.availablePackages.find((p) => p.packageType === 'ANNUAL');
        const monthly = o?.monthly ?? o?.availablePackages.find((p) => p.packageType === 'MONTHLY');
        setSelectedId((annual ?? monthly ?? o?.availablePackages[0])?.identifier ?? null);
      })
      .catch(() => setOffering(null));
  }, []);

  useEffect(() => {
    if (isPro) router.back();
  }, [isPro]);

  const packages: PurchasesPackage[] = offering?.availablePackages ?? [];

  async function buy() {
    const pkg = packages.find((p) => p.identifier === selectedId);
    if (!pkg) {
      Alert.alert('Unavailable', 'Subscriptions are not available right now. Try again later.');
      return;
    }
    setBusy(true);
    try {
      await purchasePackage(pkg);
    } catch (err) {
      const msg = String((err as { userCancelled?: boolean; message?: string }).message ?? err);
      if (!(err as { userCancelled?: boolean }).userCancelled) {
        Alert.alert('Purchase failed', msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    setBusy(true);
    try {
      await restorePurchases();
    } catch (err) {
      Alert.alert('Restore failed', String((err as Error).message ?? err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
      <View style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg }}>
        <ProBadge size="md" />
        <Text style={[typography.display, { color: theme.text, textAlign: 'center' }]}>
          qraft Pro
        </Text>
        <Text style={[typography.body, { color: theme.textMuted, textAlign: 'center' }]}>
          Unlock everything below. Cancel anytime.
        </Text>
      </View>

      <Card style={{ gap: spacing.sm }}>
        {FEATURES.map((f) => (
          <View key={f.label} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Ionicons name={f.icon as never} size={20} color={theme.brand} />
            <Text style={[typography.body, { color: theme.text }]}>{f.label}</Text>
          </View>
        ))}
      </Card>

      <View style={{ gap: spacing.md }}>
        {packages.length === 0 ? (
          <Card>
            <Text style={[typography.body, { color: theme.textMuted, textAlign: 'center' }]}>
              Loading subscription options…
            </Text>
          </Card>
        ) : (
          packages.map((p) => (
            <PackageRow
              key={p.identifier}
              pkg={p}
              selected={p.identifier === selectedId}
              onPress={() => setSelectedId(p.identifier)}
            />
          ))
        )}
      </View>

      <Button
        title={busy ? 'Processing…' : 'Subscribe'}
        onPress={buy}
        disabled={!selectedId || busy}
        loading={busy}
        fullWidth
      />

      <Pressable onPress={restore} style={{ alignSelf: 'center', padding: spacing.sm }}>
        <Text style={[typography.bodyStrong, { color: theme.brand }]}>Restore purchases</Text>
      </Pressable>

      <Text style={[typography.caption, { color: theme.textMuted, textAlign: 'center' }]}>
        Subscriptions auto-renew until cancelled in your store account. Manage in your App Store / Play Store settings.
      </Text>
    </ScrollView>
  );
}

function PackageRow({
  pkg,
  selected,
  onPress,
}: {
  pkg: PurchasesPackage;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const isAnnual = pkg.packageType === 'ANNUAL';
  return (
    <Pressable onPress={onPress}>
      <Card
        style={{
          borderWidth: 2,
          borderColor: selected ? theme.brand : theme.border,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
        }}>
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: radius.pill,
            borderWidth: 2,
            borderColor: selected ? theme.brand : theme.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.brand }} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.bodyStrong, { color: theme.text }]}>
            {pkg.product.title || (isAnnual ? 'Annual' : 'Monthly')}
          </Text>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            {pkg.product.priceString}
            {isAnnual ? ' / year (best value)' : ' / month'}
          </Text>
        </View>
        {isAnnual ? (
          <View style={{ backgroundColor: theme.brand, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill }}>
            <Text style={[typography.caption, { color: theme.brandText, fontWeight: '700' }]}>SAVE</Text>
          </View>
        ) : null}
      </Card>
    </Pressable>
  );
}
