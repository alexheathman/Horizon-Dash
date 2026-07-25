import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useTelemetry } from '@/context/TelemetryContext';
import { MetricCard } from '@/components/MetricCard';
import { GForceIndicator } from '@/components/GForceIndicator';

export default function TelemetryScreen() {
  const { data } = useTelemetry();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const tempColor =
    data.engineTemp > 110
      ? colors.accent
      : data.engineTemp > 95
        ? colors.warning
        : colors.success;

  const fuelColor =
    data.fuelLevel < 15
      ? colors.accent
      : data.fuelLevel < 30
        ? colors.warning
        : colors.success;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: isWeb ? 67 : insets.top,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.primary }]}>TELEMETRY</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Live vehicle data
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: isWeb ? 84 : insets.bottom + 70 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Engine section ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ENGINE</Text>
        <View style={styles.row}>
          <View style={styles.col}>
            <MetricCard
              label="Engine Temp"
              value={data.engineTemp}
              unit="°C"
              icon="thermometer"
              valueColor={tempColor}
              progress={Math.max(0, (data.engineTemp - 60) / 70)}
              warning={data.engineTemp > 95}
            />
          </View>
          <View style={styles.col}>
            <MetricCard
              label="Boost"
              value={data.boost}
              unit="psi"
              icon="wind"
              valueColor={colors.primary}
              progress={data.boost / 30}
            />
          </View>
        </View>

        {/* ── Fuel section ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FUEL</Text>
        <MetricCard
          label="Fuel Level"
          value={data.fuelLevel}
          unit="%"
          icon="droplet"
          valueColor={fuelColor}
          progress={data.fuelLevel / 100}
          warning={data.fuelLevel < 30}
        />

        {/* ── Input section ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>DRIVER INPUTS</Text>
        <View style={styles.row}>
          <View style={styles.col}>
            <MetricCard
              label="Throttle"
              value={data.throttle}
              unit="%"
              icon="chevrons-up"
              valueColor={colors.success}
              progress={data.throttle / 100}
            />
          </View>
          <View style={styles.col}>
            <MetricCard
              label="Brake"
              value={data.brake}
              unit="%"
              icon="chevrons-down"
              valueColor={data.brake > 5 ? colors.accent : colors.mutedForeground}
              progress={data.brake / 100}
            />
          </View>
        </View>

        {/* ── G-Force section ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          LATERAL & LONGITUDINAL FORCES
        </Text>
        <View style={[styles.gForceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <GForceIndicator
            gLateral={data.gLateral}
            gLongitudinal={data.gLongitudinal}
          />
          <View style={styles.gForceStats}>
            <View style={styles.gStatRow}>
              <Text style={[styles.gStatLabel, { color: colors.mutedForeground }]}>
                LATERAL
              </Text>
              <Text
                style={[
                  styles.gStatValue,
                  {
                    color:
                      Math.abs(data.gLateral) > 2
                        ? colors.accent
                        : Math.abs(data.gLateral) > 1
                          ? colors.warning
                          : colors.foreground,
                  },
                ]}
              >
                {data.gLateral >= 0 ? '+' : ''}{data.gLateral.toFixed(2)} G
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.gStatRow}>
              <Text style={[styles.gStatLabel, { color: colors.mutedForeground }]}>
                LONGITUDINAL
              </Text>
              <Text
                style={[
                  styles.gStatValue,
                  {
                    color:
                      Math.abs(data.gLongitudinal) > 2
                        ? colors.accent
                        : Math.abs(data.gLongitudinal) > 1
                          ? colors.warning
                          : colors.foreground,
                  },
                ]}
              >
                {data.gLongitudinal >= 0 ? '+' : ''}{data.gLongitudinal.toFixed(2)} G
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.gStatRow}>
              <Text style={[styles.gStatLabel, { color: colors.mutedForeground }]}>
                COMBINED
              </Text>
              <Text style={[styles.gStatValue, { color: colors.foreground }]}>
                {Math.sqrt(data.gLateral ** 2 + data.gLongitudinal ** 2).toFixed(2)} G
              </Text>
            </View>
          </View>
        </View>

        {/* ── Speed & gear section ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SPEED & TRANSMISSION</Text>
        <View style={styles.row}>
          <View style={styles.col}>
            <MetricCard
              label="Speed"
              value={Math.round(data.speed)}
              unit="km/h"
              icon="navigation"
              valueColor={colors.foreground}
            />
          </View>
          <View style={styles.col}>
            <MetricCard
              label="RPM"
              value={Math.round(data.rpm / 100) * 100}
              icon="activity"
              valueColor={data.rpm > 6400 ? colors.accent : colors.foreground}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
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
  content: {
    padding: 16,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 2,
    marginTop: 12,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  col: { flex: 1 },
  gForceCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 16,
  },
  gForceStats: {
    width: '100%',
    gap: 0,
  },
  gStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  gStatLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.5,
  },
  gStatValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
  },
});
