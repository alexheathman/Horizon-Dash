import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';

const SIZE = 130;
const CX = SIZE / 2;
const CY = SIZE / 2;
const MAX_G = 3;
const OUTER_R = 54;

interface Props {
  gLateral: number;
  gLongitudinal: number;
}

export function GForceIndicator({ gLateral, gLongitudinal }: Props) {
  const colors = useColors();

  const clamped = {
    x: Math.max(-MAX_G, Math.min(MAX_G, gLateral)),
    y: Math.max(-MAX_G, Math.min(MAX_G, gLongitudinal)),
  };

  const dotX = CX + (clamped.x / MAX_G) * OUTER_R;
  const dotY = CY - (clamped.y / MAX_G) * OUTER_R; // screen Y inverted

  const gMagnitude = Math.sqrt(clamped.x ** 2 + clamped.y ** 2);
  const dotColor =
    gMagnitude < 1 ? colors.success : gMagnitude < 2 ? colors.warning : colors.accent;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>G-FORCE</Text>
      <Svg width={SIZE} height={SIZE}>
        {/* Reference rings */}
        {[1, 2, 3].map((ring) => (
          <Circle
            key={ring}
            cx={CX}
            cy={CY}
            r={(OUTER_R * ring) / MAX_G}
            stroke={colors.border}
            strokeWidth={ring === 3 ? 1 : 0.5}
            fill="none"
          />
        ))}
        {/* Crosshairs */}
        <Path
          d={`M ${CX} ${CY - OUTER_R} L ${CX} ${CY + OUTER_R}`}
          stroke={colors.muted}
          strokeWidth={0.5}
        />
        <Path
          d={`M ${CX - OUTER_R} ${CY} L ${CX + OUTER_R} ${CY}`}
          stroke={colors.muted}
          strokeWidth={0.5}
        />
        {/* Glow halo */}
        <Circle cx={dotX} cy={dotY} r={12} fill={dotColor} opacity={0.15} />
        {/* Dot */}
        <Circle cx={dotX} cy={dotY} r={6} fill={dotColor} />
      </Svg>
      <View style={styles.values}>
        <Text style={[styles.gValue, { color: colors.mutedForeground }]}>
          LAT {clamped.x >= 0 ? '+' : ''}{clamped.x.toFixed(1)}G
        </Text>
        <Text style={[styles.gValue, { color: colors.mutedForeground }]}>
          LON {clamped.y >= 0 ? '+' : ''}{clamped.y.toFixed(1)}G
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.5,
  },
  values: {
    flexDirection: 'row',
    gap: 12,
  },
  gValue: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0.5,
  },
});
