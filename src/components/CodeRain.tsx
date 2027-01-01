import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// Strips of falling code. Each one tiles seamlessly top to bottom.
const STRIPS = [
  require('../../assets/code-rain-1.png'),
  require('../../assets/code-rain-2.png'),
  require('../../assets/code-rain-3.png'),
  require('../../assets/code-rain-4.png'),
];
const COLUMN_WIDTH = 9;
const COLUMN_GAP = 2;
const STRIP_HEIGHT = COLUMN_WIDTH * (1320 / 30);

type ColumnProps = { index: number; screenHeight: number; still: boolean };

function Column({ index, screenHeight, still }: ColumnProps) {
  const fall = useRef(new Animated.Value(0)).current;
  const { phase, duration, opacity } = useMemo(
    () => ({
      phase: Math.random() * STRIP_HEIGHT,
      duration: 2200 + Math.random() * 3000,
      opacity: 0.65 + Math.random() * 0.35,
    }),
    []
  );

  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(
      Animated.timing(fall, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [still, duration]);

  // One spare strip for the fall and one for the random starting offset, so
  // neither end of the column ever comes into view.
  const copies = Math.ceil(screenHeight / STRIP_HEIGHT) + 2;
  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [0, STRIP_HEIGHT] });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: index * (COLUMN_WIDTH + COLUMN_GAP),
        top: phase - STRIP_HEIGHT * 2,
        opacity,
        transform: [{ translateY }],
      }}
    >
      {Array.from({ length: copies }, (_, i) => (
        <Image key={i} source={STRIPS[(index * 3) % STRIPS.length]} style={styles.strip} />
      ))}
    </Animated.View>
  );
}

/** Full-screen falling code, meant to sit behind other content. */
export function CodeRain() {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const columns = Math.ceil(width / (COLUMN_WIDTH + COLUMN_GAP));

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.clip]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: columns }, (_, i) => (
        <Column key={i} index={i} screenHeight={height} still={still} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  strip: { width: COLUMN_WIDTH, height: STRIP_HEIGHT },
});
