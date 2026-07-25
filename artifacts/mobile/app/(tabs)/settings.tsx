import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useTelemetry } from '@/context/TelemetryContext';

function SwitchRow({
  label,
  sublabel,
  value,
  onToggle,
}: {
  label: string;
  sublabel?: string;
  value: boolean;
  onToggle: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.switchRow,
        { opacity: pressed ? 0.7 : 1, borderBottomColor: colors.border },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onToggle();
      }}
    >
      <View style={styles.switchText}>
        <Text style={[styles.switchLabel, { color: colors.foreground }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.switchSublabel, { color: colors.mutedForeground }]}>
            {sublabel}
          </Text>
        ) : null}
      </View>
      <View
        style={[
          styles.toggle,
          {
            backgroundColor: value ? colors.primary : colors.muted,
          },
        ]}
      >
        <View
          style={[
            styles.toggleThumb,
            {
              backgroundColor: colors.foreground,
              transform: [{ translateX: value ? 18 : 2 }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

function InputRow({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
}) {
  const colors = useColors();
  return (
    <View style={[styles.inputRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        style={[styles.input, { color: colors.foreground }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType ?? 'default'}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings } = useTelemetry();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [ip, setIp] = useState(settings.serverIP);
  const [port, setPort] = useState(settings.serverPort);

  const saveConnection = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateSettings({ serverIP: ip, serverPort: port });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: isWeb ? 67 : insets.top,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.primary }]}>SETTINGS</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Connection & preferences
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: isWeb ? 84 : insets.bottom + 70 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── App settings ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            APP SETTINGS
          </Text>
          <SwitchRow
            label="Demo Mode"
            sublabel="Simulate realistic driving data"
            value={settings.demoMode}
            onToggle={() => updateSettings({ demoMode: !settings.demoMode })}
          />
          <SwitchRow
            label="Speed in mph"
            sublabel={settings.units === 'mph' ? 'Currently showing mph' : 'Currently showing km/h'}
            value={settings.units === 'mph'}
            onToggle={() =>
              updateSettings({ units: settings.units === 'mph' ? 'kmh' : 'mph' })
            }
          />
        </View>

        {/* ── Game connection ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            GAME CONNECTION
          </Text>
          <InputRow
            label="IP ADDRESS"
            value={ip}
            onChangeText={setIp}
            placeholder="192.168.1.100"
            keyboardType="default"
          />
          <InputRow
            label="UDP PORT"
            value={port}
            onChangeText={setPort}
            placeholder="20777"
            keyboardType="numeric"
          />
          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
                marginTop: 12,
              },
            ]}
            onPress={saveConnection}
          >
            <Feather name="save" size={15} color={colors.primaryForeground} />
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
              Save Connection
            </Text>
          </Pressable>
        </View>

        {/* ── How to connect ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            HOW TO CONNECT
          </Text>
          {[
            {
              step: '01',
              text: 'In Forza Horizon, go to Settings → HUD & Game Options',
            },
            {
              step: '02',
              text: 'Enable "Data Out" and set the IP to your phone\'s local address',
            },
            {
              step: '03',
              text: 'Set "Data Out Port" to 20777 (or your custom port above)',
            },
            {
              step: '04',
              text: 'Run a UDP relay app on your PC to bridge UDP → WebSocket, then connect',
            },
          ].map(({ step, text }) => (
            <View key={step} style={[styles.stepRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.stepNum, { color: colors.primary }]}>{step}</Text>
              <Text style={[styles.stepText, { color: colors.foreground }]}>{text}</Text>
            </View>
          ))}
        </View>

        {/* ── Supported games ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            SUPPORTED GAMES
          </Text>
          {[
            'Forza Horizon 5 / 6',
            'Forza Motorsport 7+',
            'Any game with Forza UDP telemetry format',
          ].map((game) => (
            <View key={game} style={[styles.gameRow, { borderBottomColor: colors.border }]}>
              <Feather name="check-circle" size={14} color={colors.success} />
              <Text style={[styles.gameText, { color: colors.foreground }]}>{game}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 4,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 14 },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 2,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  switchText: { flex: 1, gap: 2 },
  switchLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  switchSublabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  toggle: {
    width: 42,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1,
    width: 90,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginBottom: 14,
    paddingVertical: 12,
    borderRadius: 8,
  },
  saveBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    alignItems: 'flex-start',
  },
  stepNum: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    lineHeight: 20,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  gameText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
});
