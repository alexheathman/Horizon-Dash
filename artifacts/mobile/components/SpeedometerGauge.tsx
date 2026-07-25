import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';

const SIZE = 260;
const CX = SIZE / 2;
const CY = SIZE / 2;
const TRACK_R = 108;
const STROKE_W = 12;
const GLOW_W = 22;
const START_ANGLE = 225;
const TOTAL_SWEEP = 270;
const NEEDLE_LENGTH = TRACK_R - 22;

function toRad(deg: number) {
  return ((deg - 90) * Math.PI) / 180;
}

function polar(r: number, deg: number) {
  return { x: CX + r * Math.cos(toRad(deg)), y: CY + r * Math.sin(toRad(deg)) };
}

function arcD(r: number, startDeg: number, sweepDeg: number): string {
  const clamped = Math.max(0.5, Math.min(sweepDeg, TOTAL_SWEEP - 0.5));
  const endDeg = startDeg + clamped;
  const s = polar(r, startDeg);
  const e = polar(r, endDeg);
  const large = clamped > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

const TRACK_PATH = arcD(TRACK_R, START_ANGLE, TOTAL_SWEEP);

// Speed label positions
const SPEED_LABELS: { value: number; label: string }[] = [
  { value: 0, label: '0' },
  { value: 100, label: '100' },
  { value: 200, label: '200' },
  { value: 300, label: '300' },
];

interface Props {
  speed: number;
  maxSpeed?: number;
  units: string;
}

export function SpeedometerGauge({ speed, maxSpeed = 300, units }: Props) {
  const colors = useColors();
  const speedSV = useSharedValue(speed);

  useEffect(() => {
    speedSV.value = withTiming(speed, { duration: 120 });
  }, [speed]);

  const needleStyle = useAnimatedStyle(() => {
    const angle = START_ANGLE + (speedSV.value / maxSpeed) * TOTAL_SWEEP;
    return { transform: [{ rotate: `${angle}deg` }] };
  });

  const progressSweep = (speed / maxSpeed) * TOTAL_SWEEP;
  const arcColor =
    speed < maxSpeed * 0.33
      ? colors.primary
      : speed < maxSpeed * 0.67
        ? colors.warning
        : colors.accent;

  const progressPath = progressSweep > 0.5 ? arcD(TRACK_R, START_ANGLE, progressSweep) : null;
  const glowPath = progressSweep > 0.5 ? arcD(TRACK_R, START_ANGLE, progressSweep) : null;

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        {/* Ambient glow arc */}
        {glowPath && (
          <Path
            d={glowPath}
            stroke={arcColor}
            strokeWidth={GLOW_W}
            fill="none"
            strokeLinecap="round"
            opacity={0.12}
          />
        )}
        {/* Background track */}
        <Path
          d={TRACK_PATH}
          stroke={colors.border}
          strokeWidth={STROKE_W}
          fill="none"
          strokeLinecap="round"
        />
        {/* Progress arc */}
        {progressPath && (
          <Path
            d={progressPath}
            stroke={arcColor}
            strokeWidth={STROKE_W}
            fill="none"
            strokeLinecap="round"
          />
        )}
        {/* Speed label dots */}
        {SPEED_LABELS.map(({ value, label }) => {
          const angleDeg = START_ANGLE + (value / maxSpeed) * TOTAL_SWEEP;
          const pos = polar(TRACK_R + STROKE_W / 2 + 10, angleDeg);
          const isActive = speed >= value;
          return (
            <Circle
              key={label}
              cx={pos.x}
              cy={pos.y}
              r={3}
              fill={isActive ? arcColor : colors.mutedForeground}
              opacity={isActive ? 0.9 : 0.3}
            />
          );
        })}
        {/* Center background circle */}
        <Circle cx={CX} cy={CY} r={72} fill={colors.background} />
        <Circle cx={CX} cy={CY} r={72} stroke={colors.border} strokeWidth={1} fill="none" />
      </Svg>

      {/* Animated needle — full height doubled so center of element = gauge center */}
      <Animated.View style={[styles.needleWrapper, needleStyle]}>
        <View style={[styles.needle, { backgroundColor: colors.primary }]} />
        {/* transparent spacer for rotation origin */}
      </Animated.View>

      {/* Center pin */}
      <View style={[styles.pin, { backgroundColor: colors.primary, shadowColor: colors.primary }]} />

      {/* Center speed text */}
      <View style={styles.centerText} pointerEvents="none">
        <Text style={[styles.speedNum, { color: colors.foreground }]}>
          {Math.round(speed)}
        </Text>
        <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>
          {units.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleWrapper: {
    position: 'absolute',
    width: 3,
    height: NEEDLE_LENGTH * 2,
    top: CY - NEEDLE_LENGTH,
    left: CX - 1.5,
    alignItems: 'center',
  },
  needle: {
    width: 3,
    height: NEEDLE_LENGTH,
    borderRadius: 2,
    opacity: 0.95,
  },
  pin: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 6,
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    top: CY + 10,
  },
  speedNum: {
    fontSize: 52,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -2,
    lineHeight: 56,
  },
  unitLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 3,
    marginTop: 2,
  },
});
