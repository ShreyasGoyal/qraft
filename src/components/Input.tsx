import { Text, TextInput, type TextInputProps, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';

type Props = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
};

export function Input({ label, hint, error, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      {label ? (
        <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={theme.textMuted}
        style={[
          {
            backgroundColor: theme.surfaceAlt,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: error ? theme.danger : theme.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            color: theme.text,
            fontSize: typography.body.fontSize,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={[typography.caption, { color: theme.danger }]}>{error}</Text>
      ) : hint ? (
        <Text style={[typography.caption, { color: theme.textMuted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}
