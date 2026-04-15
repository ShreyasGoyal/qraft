import { ActivityIndicator, Pressable, Text, View, type ViewStyle } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  fullWidth,
  iconLeft,
  iconRight,
  style,
}: Props) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const palette = (() => {
    switch (variant) {
      case 'primary':
        return { bg: theme.brand, fg: theme.brandText, border: theme.brand };
      case 'secondary':
        return { bg: theme.surfaceAlt, fg: theme.text, border: theme.border };
      case 'ghost':
        return { bg: 'transparent', fg: theme.text, border: 'transparent' };
      case 'danger':
        return { bg: theme.danger, fg: '#FFFFFF', border: theme.danger };
    }
  })();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderRadius: radius.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
        {loading ? (
          <ActivityIndicator color={palette.fg} />
        ) : (
          <>
            {iconLeft}
            <Text style={[typography.bodyStrong, { color: palette.fg }]}>{title}</Text>
            {iconRight}
          </>
        )}
      </View>
    </Pressable>
  );
}
