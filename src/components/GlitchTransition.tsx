import { usePathname } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, Easing, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// Every screen arrives with a short digital glitch: the screen itself jolts
// sideways while torn bands of colour flicker across it. It's cosmetic only —
// taps pass straight through and navigation is untouched.
const DURATION_MS = 480;

type Band = { color: string; top: DimensionValue; height: number; from: number; to: number; shift: number };

// `from`/`to` are the slice of the glitch each band is visible for.
const BANDS: Band[] = [
  { color: 'rgba(15, 110, 255, 0.55)', top: '12%', height: 22, from: 0.02, to: 0.3, shift: 26 },
  { color: 'rgba(156, 228, 252, 0.45)', top: '15%', height: 5, from: 0.08, to: 0.36, shift: -34 },
  { color: 'rgba(112, 220, 255, 0.5)', top: '37%', height: 9, from: 0.18, to: 0.5, shift: -22 },
  { color: 'rgba(15, 110, 255, 0.4)', top: '46%', height: 46, from: 0.3, to: 0.52, shift: 30 },
  { color: 'rgba(255, 255, 255, 0.45)', top: '52%', height: 3, from: 0.3, to: 0.6, shift: -18 },
  { color: 'rgba(156, 228, 252, 0.4)', top: '68%', height: 14, from: 0.45, to: 0.72, shift: 24 },
  { color: 'rgba(112, 220, 255, 0.45)', top: '84%', height: 7, from: 0.55, to: 0.85, shift: -28 },
];

export function GlitchTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  // Rests at 1: glitch finished, everything in its normal place.
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduceMotion) return;
    progress.setValue(0);
    const glitch = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    glitch.start();
    return () => {
      glitch.stop();
      progress.setValue(1);
    };
  }, [pathname, reduceMotion]);

  const jolt = progress.interpolate({
    inputRange: [0, 0.08, 0.2, 0.32, 0.44, 0.58, 0.72, 0.86, 1],
    outputRange: [0, -16, 12, -7, 14, -9, 5, -2, 0],
  });
  const tear = progress.interpolate({
    inputRange: [0, 0.1, 0.25, 0.4, 0.55, 1],
    outputRange: ['0deg', '1.6deg', '-1.2deg', '0.8deg', '0deg', '0deg'],
  });

  return (
    <View style={styles.fill}>
      <Animated.View style={[styles.fill, { transform: [{ translateX: jolt }, { skewX: tear }] }]}>
        {children}
      </Animated.View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
        {BANDS.map(({ color, top, height, from, to, shift }) => (
          <Animated.View
            key={`${top}`}
            style={[
              styles.band,
              {
                top,
                height,
                backgroundColor: color,
                // Snaps on and off rather than fading, like a dropped signal.
                opacity: progress.interpolate({
                  inputRange: [0, from, from + 0.01, to, to + 0.01, 1],
                  outputRange: [0, 0, 1, 1, 0, 0],
                }),
                transform: [
                  { translateX: progress.interpolate({ inputRange: [0, from, to, 1], outputRange: [shift, shift, -shift, -shift] }) },
                ],
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: '#000000',
  },
  clip: {
    overflow: 'hidden',
  },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
