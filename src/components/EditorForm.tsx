import { Pressable, Text, View } from 'react-native';
import { Input } from './Input';
import { spacing, typography, useTheme, radius } from '@/theme';
import type {
  EmailPayload,
  QRContent,
  QRContentType,
  SmsPayload,
  VCardPayload,
  WifiPayload,
} from '@/lib/qr/types';

type Props = {
  type: QRContentType;
  content: QRContent;
  onChange: (next: QRContent) => void;
};

export function EditorForm({ type, content, onChange }: Props) {
  switch (type) {
    case 'url':
      return (
        <Input
          label="URL"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="https://example.com"
          value={(content.type === 'url' ? content.value : '') as string}
          onChangeText={(v) => onChange({ type: 'url', value: v })}
        />
      );
    case 'text':
      return (
        <Input
          label="Text"
          multiline
          numberOfLines={4}
          placeholder="Whatever you want to encode"
          value={(content.type === 'text' ? content.value : '') as string}
          onChangeText={(v) => onChange({ type: 'text', value: v })}
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />
      );
    case 'wifi': {
      const v = (content.type === 'wifi' ? content.value : { ssid: '', password: '', auth: 'WPA' }) as WifiPayload;
      return (
        <View style={{ gap: spacing.md }}>
          <Input
            label="Network name (SSID)"
            value={v.ssid}
            autoCapitalize="none"
            onChangeText={(ssid) => onChange({ type: 'wifi', value: { ...v, ssid } })}
          />
          <Input
            label="Password"
            value={v.password}
            autoCapitalize="none"
            secureTextEntry
            onChangeText={(password) => onChange({ type: 'wifi', value: { ...v, password } })}
          />
          <SegmentedControl
            label="Encryption"
            value={v.auth}
            options={[
              { label: 'WPA/WPA2', value: 'WPA' },
              { label: 'WEP', value: 'WEP' },
              { label: 'None', value: 'nopass' },
            ]}
            onChange={(auth) =>
              onChange({ type: 'wifi', value: { ...v, auth: auth as WifiPayload['auth'] } })
            }
          />
          <SegmentedControl
            label="Hidden network"
            value={v.hidden ? 'yes' : 'no'}
            options={[
              { label: 'No', value: 'no' },
              { label: 'Yes', value: 'yes' },
            ]}
            onChange={(val) =>
              onChange({ type: 'wifi', value: { ...v, hidden: val === 'yes' } })
            }
          />
        </View>
      );
    }
    case 'vcard': {
      const v = (content.type === 'vcard' ? content.value : { firstName: '', lastName: '' }) as VCardPayload;
      const update = (patch: Partial<VCardPayload>) =>
        onChange({ type: 'vcard', value: { ...v, ...patch } });
      return (
        <View style={{ gap: spacing.md }}>
          <Input label="First name" value={v.firstName} onChangeText={(firstName) => update({ firstName })} />
          <Input label="Last name" value={v.lastName} onChangeText={(lastName) => update({ lastName })} />
          <Input label="Organization" value={v.organization ?? ''} onChangeText={(organization) => update({ organization })} />
          <Input label="Title" value={v.title ?? ''} onChangeText={(title) => update({ title })} />
          <Input label="Phone" keyboardType="phone-pad" value={v.phone ?? ''} onChangeText={(phone) => update({ phone })} />
          <Input label="Email" autoCapitalize="none" keyboardType="email-address" value={v.email ?? ''} onChangeText={(email) => update({ email })} />
          <Input label="Website" autoCapitalize="none" keyboardType="url" value={v.url ?? ''} onChangeText={(url) => update({ url })} />
          <Input label="Address" value={v.address ?? ''} onChangeText={(address) => update({ address })} />
          <Input label="Note" multiline value={v.note ?? ''} onChangeText={(note) => update({ note })} style={{ minHeight: 80, textAlignVertical: 'top' }} />
        </View>
      );
    }
    case 'email': {
      const v = (content.type === 'email' ? content.value : { to: '' }) as EmailPayload;
      return (
        <View style={{ gap: spacing.md }}>
          <Input label="To" autoCapitalize="none" keyboardType="email-address" value={v.to} onChangeText={(to) => onChange({ type: 'email', value: { ...v, to } })} />
          <Input label="Subject" value={v.subject ?? ''} onChangeText={(subject) => onChange({ type: 'email', value: { ...v, subject } })} />
          <Input label="Body" multiline value={v.body ?? ''} onChangeText={(body) => onChange({ type: 'email', value: { ...v, body } })} style={{ minHeight: 100, textAlignVertical: 'top' }} />
        </View>
      );
    }
    case 'phone':
      return (
        <Input
          label="Phone number"
          keyboardType="phone-pad"
          placeholder="+1 415 555 1212"
          value={(content.type === 'phone' ? content.value : '') as string}
          onChangeText={(v) => onChange({ type: 'phone', value: v })}
        />
      );
    case 'sms': {
      const v = (content.type === 'sms' ? content.value : { number: '' }) as SmsPayload;
      return (
        <View style={{ gap: spacing.md }}>
          <Input label="Phone number" keyboardType="phone-pad" value={v.number} onChangeText={(number) => onChange({ type: 'sms', value: { ...v, number } })} />
          <Input label="Message" multiline value={v.message ?? ''} onChangeText={(message) => onChange({ type: 'sms', value: { ...v, message } })} style={{ minHeight: 80, textAlignVertical: 'top' }} />
        </View>
      );
    }
  }
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (v: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>{label}</Text>
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: theme.surfaceAlt,
          borderRadius: radius.md,
          padding: 2,
        }}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              style={{
                flex: 1,
                paddingVertical: spacing.sm,
                alignItems: 'center',
                borderRadius: radius.md - 2,
                backgroundColor: active ? theme.surface : 'transparent',
              }}>
              <Text style={[typography.bodyStrong, { color: active ? theme.text : theme.textMuted }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
