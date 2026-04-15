import { Pressable, ScrollView, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';

const SWATCHES = [
  '#0B0B0F', '#FFFFFF', '#7C5CFF', '#FF5C7A', '#FFB85C',
  '#3DD68C', '#1F6FEB', '#0EA5E9', '#A855F7', '#EAB308',
  '#DC2626', '#16A34A', '#14B8A6', '#F472B6', '#525252',
];

type Props = {
  value: string;
  onChange: (color: string) => void;
  label: string;
};

export function ColorPicker({ value, onChange, label }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
        {label}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {SWATCHES.map((c) => {
          const isActive = c.toLowerCase() === value.toLowerCase();
          return (
            <Pressable
              key={c}
              onPress={() => onChange(c)}
              accessibilityRole="button"
              accessibilityLabel={`Color ${c}`}
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.pill,
                backgroundColor: c,
                borderWidth: isActive ? 3 : 1,
                borderColor: isActive ? theme.brand : theme.border,
              }}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}
