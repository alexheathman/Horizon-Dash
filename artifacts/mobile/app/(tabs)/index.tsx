import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useTelemetry } from '@/context/TelemetryContext';
import { SpeedometerGauge } from '@/components/SpeedometerGauge';
import { RPMBar } from '@/components/RPMBar';

function formatLapTime(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  const frac = Math.floor((ms % 1000) / 10);
  return `${min}:${String(sec).padStart(2, '0')}.${String(frac).padStart(2, '0')}`;
}

export default function DashboardScreen() {
  const { data, settings } = useTelemetry();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const displaySpeed =
    settings.units === 'mph' ? data.speed * 0.621371 : data.speed;
  const displayMaxSpeed = settings.units === 'mph' ? 186 : 300;
  const speedUnit = settings.units === 'mph' ? 'mph' : 'km/h';

  const gearLabel =
    data.gear === 0 ? 'N' : data.gear === -1 ? 'R' : `${data.gear}`;

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: isWeb ? 67 : insets.top,
          paddingBottom: isWeb ? 84 : insets.bottom + 60,
        },
      ]}
    >
      {/* ── Status bar ── */}
      <View style={styles.statusBar}>
        <Text style={[styles.appTitle, { color: colors.primary }]}>DRIVEHUB</Text>
        <View style={styles.statusRight}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor: data.connected ? colors.success : colors.mutedForeground,
              },
            ]}
          />
          <Text style={[styles.statusLabel, { color: colors.mutedForeground }]}>
            {settings.demoMode ? 'DEMO' : data.connected ? 'LIVE' : 'OFFLINE'}
          </Text>
        </View>
      </View>

      {/* ── Speedometer ── */}
      <View style={styles.gaugeRow}>
        <SpeedometerGauge
          speed={displaySpeed}
          maxSpeed={displayMaxSpeed}
          units={speedUnit}
        />
      </View>

      {/* ── Gear + RPM ── */}
      <View style={styles.gearRpmRow}>
        <View style={[styles.gearBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.gearLetter, { color: colors.primary }]}>{gearLabel}</Text>
          <Text style={[styles.gearCaption, { color: colors.mutedForeground }]}>GEAR</Text>
        </View>

        <View style={styles.rpmSection}>
          <View style={styles.rpmHeader}>
            <Text style={[styles.rpmCaption, { color: colors.mutedForeground }]}>RPM</Text>
            <Text
              style={[
                styles.rpmValue,
                { color: data.rpm > 6400 ? colors.accent : colors.foreground },
              ]}
            >
              {Math.round(data.rpm).toLocaleString()}
            </Text>
          </View>
          <RPMBar rpm={data.rpm} />
          {/* Redline label */}
          <View style={styles.rpmLabels}>
            <Text style={[styles.rpmScale, { color: colors.mutedForeground }]}>0</Text>
            <Text style={[styles.rpmScale, { color: colors.accent }]}>REDLINE</Text>
            <Text style={[styles.rpmScale, { color: colors.mutedForeground }]}>8k</Text>
          </View>
        </View>
      </View>

      {/* ── Throttle / Brake ── */}
      <View style={styles.pedalRow}>
        {/* Throttle */}
        <View style={[styles.pedalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.pedalLabel, { color: colors.mutedForeground }]}>THROTTLE</Text>
          <Text style={[styles.pedalValue, { color: colors.success }]}>
            {Math.round(data.throttle)}%
          </Text>
          <View style={[styles.pedalTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.pedalFill,
                { width: `${data.throttle}%`, backgroundColor: colors.success },
              ]}
            />
          </View>
        </View>

        {/* Boost */}
        <View style={[styles.pedalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.pedalLabel, { color: colors.mutedForeground }]}>BOOST</Text>
          <Text style={[styles.pedalValue, { color: colors.primary }]}>
            {data.boost.toFixed(1)} psi
          </Text>
          <View style={[styles.pedalTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.pedalFill,
                { width: `${(data.boost / 30) * 100}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>

        {/* Brake */}
        <View style={[styles.pedalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.pedalLabel, { color: colors.mutedForeground }]}>BRAKE</Text>
          <Text
            style={[
              styles.pedalValue,
              { color: data.brake > 5 ? colors.accent : colors.mutedForeground },
            ]}
          >
            {Math.round(data.brake)}%
          </Text>
          <View style={[styles.pedalTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.pedalFill,
                { width: `${data.brake}%`, backgroundColor: colors.accent },
              ]}
            />
          </View>
        </View>
      </View>

      {/* ── Lap time ── */}
      <View style={styles.lapRow}>
        <Text style={[styles.lapLabel, { color: colors.mutedForeground }]}>LAP TIME</Text>
        <Text style={[styles.lapTime, { color: colors.foreground }]}>
          {formatLapTime(data.lapTimeMs)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  appTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 4,
  },
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 2,
  },
  gaugeRow: {
    alignItems: 'center',
    marginVertical: 4,
  },
  gearRpmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8,
  },
  gearBox: {
    width: 62,
    height: 62,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
  },
  gearLetter: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    lineHeight: 36,
  },
  gearCaption: {
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 2,
  },
  rpmSection: {
    flex: 1,
    gap: 6,
  },
  rpmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  rpmCaption: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 2,
  },
  rpmValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  rpmLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rpmScale: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
  },
  pedalRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  pedalCard: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 5,
  },
  pedalLabel: {
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.5,
  },
  pedalValue: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
    lineHeight: 22,
  },
  pedalTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  pedalFill: {
    height: 3,
    borderRadius: 2,
  },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 2,
  },
  lapLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 2,
  },
  lapTime: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
  },
});
