import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { spacing, typography, useTheme } from '@/theme';

export default function NotFoundScreen() {
  const theme = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View
        style={{
          flex: 1,
          backgroundColor: theme.bg,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.lg,
          gap: spacing.md,
        }}>
        <Text style={[typography.title, { color: theme.text }]}>This screen doesn't exist.</Text>
        <Link href="/" style={{ color: theme.brand }}>
          <Text style={[typography.bodyStrong, { color: theme.brand }]}>Go home</Text>
        </Link>
      </View>
    </>
  );
}
