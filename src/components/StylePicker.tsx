import { Pressable, ScrollView, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';
import type { CornerStyle, DotStyle } from '@/lib/qr/types';

const DOT_STYLES: { id: DotStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dot', label: 'Dots' },
  { id: 'diamond', label: 'Diamond' },
];

const CORNER_STYLES: { id: CornerStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dot', label: 'Circle' },
];

type Props = {
  dotStyle: DotStyle;
  cornerStyle: CornerStyle;
  onDotChange: (style: DotStyle) => void;
  onCornerChange: (style: CornerStyle) => void;
};

export function StylePicker({ dotStyle, cornerStyle, onDotChange, onCornerChange }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.sm }}>
        <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
          Dot style
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {DOT_STYLES.map((s) => (
            <Chip
              key={s.id}
              label={s.label}
              active={s.id === dotStyle}
              onPress={() => onDotChange(s.id)}
            />
          ))}
        </ScrollView>
      </View>
      <View style={{ gap: spacing.sm }}>
        <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
          Corner style
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {CORNER_STYLES.map((s) => (
            <Chip
              key={s.id}
              label={s.label}
              active={s.id === cornerStyle}
              onPress={() => onCornerChange(s.id)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.pill,
        backgroundColor: active ? theme.brand : theme.surfaceAlt,
        borderWidth: 1,
        borderColor: active ? theme.brand : theme.border,
      }}>
      <Text
        style={[
          typography.bodyStrong,
          { color: active ? theme.brandText : theme.text },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}
