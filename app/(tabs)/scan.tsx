import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, useTheme } from '@/theme';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { decode } from '@/lib/qr/decode';
import { encode, describe } from '@/lib/qr/encoders';
import { useHistory } from '@/lib/storage/history';
import { DEFAULT_STYLE, type QRConfig } from '@/lib/qr/types';

export default function ScanScreen() {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState<string | null>(null);
  const lockRef = useRef(false);
  const addHistory = useHistory((s) => s.add);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  function onBarcode(data: string) {
    if (lockRef.current) return;
    lockRef.current = true;
    setScanned(data);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    try {
      const content = decode(data);
      const config: QRConfig = { content, style: DEFAULT_STYLE, frame: 'none' };
      addHistory(config, 'scan');
    } catch {
      // best-effort, ignore
    }
  }

  function reset() {
    lockRef.current = false;
    setScanned(null);
  }

  if (!permission) {
    return <View style={{ flex: 1, backgroundColor: theme.bg }} />;
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.lg }}>
        <Ionicons name="camera-outline" size={48} color={theme.textMuted} style={{ alignSelf: 'center' }} />
        <Text style={[typography.heading, { color: theme.text, textAlign: 'center' }]}>
          Camera access required
        </Text>
        <Text style={[typography.body, { color: theme.textMuted, textAlign: 'center' }]}>
          We use the camera only on this screen to read QR codes. Nothing leaves your device.
        </Text>
        <Button title="Allow camera" onPress={requestPermission} fullWidth />
        {!permission.canAskAgain ? (
          <Button title="Open settings" variant="secondary" onPress={() => Linking.openSettings()} fullWidth />
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : (e) => onBarcode(e.data)}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 240,
            height: 240,
            borderRadius: 24,
            borderWidth: 3,
            borderColor: 'rgba(255,255,255,0.85)',
          }}
        />
      </View>
      {scanned ? <ScanResultSheet data={scanned} onClose={reset} /> : null}
    </View>
  );
}

function ScanResultSheet({ data, onClose }: { data: string; onClose: () => void }) {
  const theme = useTheme();
  const content = (() => {
    try {
      return decode(data);
    } catch {
      return null;
    }
  })();
  const label = content ? describe(content) : data;
  const reEncoded = content ? encode(content) : data;

  async function copy() {
    await Clipboard.setStringAsync(reEncoded);
    Alert.alert('Copied');
  }

  async function open() {
    if (!content) return;
    let url: string | null = null;
    if (content.type === 'url') url = encode(content);
    if (content.type === 'email') url = encode(content);
    if (content.type === 'phone') url = encode(content);
    if (content.type === 'sms') url = encode(content);
    if (!url) {
      Alert.alert('Nothing to open', 'This QR code does not contain a link or contact action.');
      return;
    }
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('Cannot open', `No app available to handle ${url}`);
      return;
    }
    Linking.openURL(url);
  }

  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.bg,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: spacing.lg,
        gap: spacing.md,
        paddingBottom: spacing.xl + (Platform.OS === 'ios' ? 12 : 0),
      }}>
      <Pressable onPress={onClose} style={{ alignSelf: 'flex-end' }}>
        <Ionicons name="close" size={24} color={theme.text} />
      </Pressable>
      <Text style={[typography.caption, { color: theme.textMuted, textTransform: 'uppercase' }]}>
        Scanned {content?.type ?? 'data'}
      </Text>
      <Card>
        <Text style={[typography.body, { color: theme.text }]} numberOfLines={3}>
          {label}
        </Text>
      </Card>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button title="Open" onPress={open} fullWidth style={{ flex: 1 }} />
        <Button title="Copy" variant="secondary" onPress={copy} fullWidth style={{ flex: 1 }} />
        <Button title="Scan again" variant="ghost" onPress={onClose} fullWidth style={{ flex: 1 }} />
      </View>
    </View>
  );
}
