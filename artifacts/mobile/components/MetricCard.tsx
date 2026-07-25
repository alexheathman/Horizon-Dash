import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface Props {
  label: string;
  value: number | string;
  unit?: string;
  valueColor?: string;
  progress?: number; // 0–1
  icon?: React.ComponentProps<typeof Feather>['name'];
  warning?: boolean;
}

export function MetricCard({
  label,
  value,
  unit,
  valueColor,
  progress,
  icon,
  warning,
}: Props) {
  const colors = useColors();
  const displayValue =
    typeof value === 'number' ? Math.round(value * 10) / 10 : value;
  const resolvedColor = valueColor ?? (warning ? colors.warning : colors.foreground);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        {icon && (
          <Feather name={icon} size={11} color={colors.mutedForeground} style={styles.icon} />
        )}
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      </View>

      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: resolvedColor }]} numberOfLines={1}>
          {displayValue}
        </Text>
        {unit ? (
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>{unit}</Text>
        ) : null}
      </View>

      {progress !== undefined && (
        <View style={[styles.track, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${Math.max(0, Math.min(100, progress * 100))}%`,
                backgroundColor: resolvedColor,
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  icon: {
    marginRight: 2,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  value: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  unit: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    paddingBottom: 3,
  },
  track: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: 3,
    borderRadius: 2,
  },
});
