import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography, useTheme } from '@/theme';
import type { LogoOverlay } from '@/lib/qr/types';

type Props = {
  value?: LogoOverlay;
  onChange: (value: LogoOverlay | undefined) => void;
};

export function LogoPicker({ value, onChange }: Props) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);

  async function pick() {
    setBusy(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Photos permission is required to pick a logo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });
      if (!result.canceled && result.assets[0]) {
        onChange({
          uri: result.assets[0].uri,
          scale: value?.scale ?? 0.18,
          padding: value?.padding ?? 6,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
        Logo
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Pressable
          onPress={pick}
          disabled={busy}
          style={{
            width: 56,
            height: 56,
            borderRadius: radius.md,
            backgroundColor: theme.surfaceAlt,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}>
          {value ? (
            <Image source={{ uri: value.uri }} style={{ width: 56, height: 56 }} />
          ) : (
            <Ionicons name="image-outline" color={theme.textMuted} size={24} />
          )}
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[typography.body, { color: theme.text }]}>
            {value ? 'Logo added' : 'Add a center logo'}
          </Text>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            We auto-set error correction to High when a logo is present so the QR stays scannable.
          </Text>
        </View>
        {value ? (
          <Pressable
            onPress={() => onChange(undefined)}
            style={{ padding: spacing.sm }}
            accessibilityLabel="Remove logo">
            <Ionicons name="close-circle" color={theme.textMuted} size={22} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
