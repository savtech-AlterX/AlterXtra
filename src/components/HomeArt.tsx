import React from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { neonCore, neonHalo } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

// Cut from Queen Savannah's home screen artwork. Each piece is two white
// alpha masks — the soft halo and the bright line inside it — so it can be
// tinted to whichever colour theme is active without going flat.
const ART = {
  quickNotes: {
    glow: require('../../assets/home/quick-notes-glow.png'),
    core: require('../../assets/home/quick-notes-core.png'),
    aspect: 148 / 140,
  },
  logo: {
    glow: require('../../assets/home/logo-glow.png'),
    core: require('../../assets/home/logo-core.png'),
    aspect: 372 / 160,
  },
  limitedBeliefs: {
    glow: require('../../assets/home/limited-beliefs-glow.png'),
    core: require('../../assets/home/limited-beliefs-core.png'),
    aspect: 146 / 157,
  },
  xtra: {
    glow: require('../../assets/home/xtra-glow.png'),
    core: require('../../assets/home/xtra-core.png'),
    aspect: 158 / 128,
  },
} as const;

type Props = { name: keyof typeof ART; style?: StyleProp<ViewStyle> };

/** Give it a width or a height; the other follows from the artwork. */
export function HomeArt({ name, style }: Props) {
  const { colors } = useAppTheme();
  const { glow, core, aspect } = ART[name];
  return (
    <View
      style={[{ aspectRatio: aspect }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Image source={glow} resizeMode="contain" style={[styles.layer, { tintColor: neonHalo(colors) } as ImageStyle]} />
      <Image source={core} resizeMode="contain" style={[styles.layer, { tintColor: neonCore(colors) } as ImageStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
