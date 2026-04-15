import { View, type ViewProps } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

export function Card({ style, children, ...rest }: ViewProps & { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderRadius: radius.lg,
          padding: spacing.lg,
          borderWidth: 1,
          borderColor: theme.border,
        },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}
