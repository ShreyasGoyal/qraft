import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography, useTheme } from '@/theme';
import { FRAMES } from '@/lib/frames';
import type { FrameTemplate } from '@/lib/qr/types';
import { ProBadge } from './ProBadge';

type Props = {
  value: FrameTemplate;
  onChange: (frame: FrameTemplate) => void;
  isPro: boolean;
  onUpsell: () => void;
};

export function FramePicker({ value, onChange, isPro, onUpsell }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
          Frame
        </Text>
        {!isPro ? <ProBadge /> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {FRAMES.map((f) => {
          const active = f.id === value;
          const locked = !isPro && f.id !== 'none';
          return (
            <Pressable
              key={f.id}
              onPress={() => (locked ? onUpsell() : onChange(f.id))}
              style={{
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                borderRadius: radius.pill,
                backgroundColor: active ? theme.brand : theme.surfaceAlt,
                borderWidth: 1,
                borderColor: active ? theme.brand : theme.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}>
              {locked ? (
                <Ionicons name="lock-closed" size={12} color={active ? theme.brandText : theme.textMuted} />
              ) : null}
              <Text
                style={[
                  typography.bodyStrong,
                  { color: active ? theme.brandText : theme.text },
                ]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
