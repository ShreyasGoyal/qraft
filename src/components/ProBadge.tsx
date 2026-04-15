import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette, radius, spacing, typography } from '@/theme';

export function ProBadge({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const isMd = size === 'md';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: palette.brand,
        paddingHorizontal: isMd ? spacing.sm : 6,
        paddingVertical: isMd ? 4 : 2,
        borderRadius: radius.pill,
      }}>
      <Ionicons name="sparkles" color="#fff" size={isMd ? 12 : 10} />
      <Text style={[typography.caption, { color: '#fff', fontWeight: '700' }]}>PRO</Text>
    </View>
  );
}
