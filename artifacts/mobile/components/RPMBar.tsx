import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

const TOTAL_SEGMENTS = 20;
const BLUE_LIMIT = 10;   // segments 0–9: primary
const AMBER_LIMIT = 15;  // segments 10–14: warning
// segments 15–19: accent (redline)

interface Props {
  rpm: number;
  maxRPM?: number;
}

export function RPMBar({ rpm, maxRPM = 8000 }: Props) {
  const colors = useColors();
  const filled = Math.round((rpm / maxRPM) * TOTAL_SEGMENTS);

  return (
    <View style={styles.row}>
      {Array.from({ length: TOTAL_SEGMENTS }, (_, i) => {
        const isLit = i < filled;
        const segColor =
          i < BLUE_LIMIT
            ? colors.primary
            : i < AMBER_LIMIT
              ? colors.warning
              : colors.accent;
        return (
          <View
            key={i}
            style={[
              styles.segment,
              {
                backgroundColor: isLit ? segColor : colors.muted,
                opacity: isLit ? 1 : 0.25,
                // Faint glow on lit segments
                shadowColor: isLit ? segColor : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: isLit ? 0.8 : 0,
                shadowRadius: isLit ? 4 : 0,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
  },
  segment: {
    flex: 1,
    height: 10,
    borderRadius: 3,
  },
});
