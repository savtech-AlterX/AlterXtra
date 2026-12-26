import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';

type Props = { size: number } & (
  | { family?: 'ionicons'; name: keyof typeof Ionicons.glyphMap }
  | { family: 'material'; name: keyof typeof MaterialCommunityIcons.glyphMap }
);

// Room for the halo inside each glyph's own box: native text shadows are
// clipped at the text bounds, so without it the glow is cut off square.
const HALO = 14;

/**
 * An icon lit like a neon tube: a wide soft halo, a tight bright one, and a
 * pale core. The halo overflows the icon's own box, so layout is unaffected.
 */
export function NeonIcon(props: Props) {
  const { colors } = useAppTheme();
  const { size } = props;

  const layer = (color: string, shadow: string, radius: number) => {
    const style = {
      padding: HALO,
      textShadowColor: shadow,
      textShadowRadius: radius,
      textShadowOffset: { width: 0, height: 0 },
    };
    return (
      // The explicit box matters: an absolute view is otherwise measured
      // against its icon-sized parent, which squeezes the padded glyph.
      <View style={[styles.layer, { width: size + HALO * 2, height: size + HALO * 2 }]} pointerEvents="none">
        {props.family === 'material' ? (
          <MaterialCommunityIcons name={props.name} size={size} color={color} style={style} />
        ) : (
          <Ionicons name={props.name} size={size} color={color} style={style} />
        )}
      </View>
    );
  };

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {layer(colors.glow, colors.glow, 14)}
      {layer(colors.glow, colors.glow, 6)}
      {layer(colors.glowStrong, colors.glow, 3)}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: -HALO, left: -HALO },
});
