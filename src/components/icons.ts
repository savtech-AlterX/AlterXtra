import * as React from 'react';
import { Platform, Text } from 'react-native';
import type { TextProps } from 'react-native';

type GlyphMap = Record<string, number>;
type IconProps = TextProps & {
  name: string;
  size?: number;
  color?: string;
};
type IconComponent = React.FC<IconProps> & {
  glyphMap: GlyphMap;
  font: Record<string, never>;
};

// Copy the glyph maps into src/generated during postinstall so Metro never
// treats the @expo/vector-icons package directory as an app asset directory.
const IoniconsGlyphMap: GlyphMap = require('../generated/icon-glyphmaps/Ionicons.json');
const MaterialCommunityIconsGlyphMap: GlyphMap = require('../generated/icon-glyphmaps/MaterialCommunityIcons.json');

function createLocalIconSet(glyphMap: GlyphMap, fontFamily: string): IconComponent {
  const Icon: IconComponent = ({ name, size = 12, color = '#000000', style, ...rest }) => {
    const codePoint = glyphMap[name];
    if (typeof codePoint !== 'number') return null;

    return React.createElement(
      Text,
      {
        // Icons sit in fixed-size boxes, so the phone's text-size setting must
        // not enlarge them past their edges.
        allowFontScaling: false,
        ...rest,
        style: [{ fontFamily, fontSize: size, color, includeFontPadding: false }, style],
      },
      String.fromCodePoint(codePoint)
    );
  };

  Icon.glyphMap = glyphMap;
  // Native fonts are installed by the expo-font config plugin, not loaded as Metro assets.
  Icon.font = {};
  return Icon;
}

export const Ionicons = createLocalIconSet(
  IoniconsGlyphMap,
  Platform.select({ ios: 'Ionicons', android: 'Ionicons', default: 'Ionicons' }) ?? 'Ionicons'
);

export const MaterialCommunityIcons = createLocalIconSet(
  MaterialCommunityIconsGlyphMap,
  Platform.select({
    ios: 'Material Design Icons',
    android: 'MaterialCommunityIcons',
    default: 'Material Design Icons',
  }) ?? 'Material Design Icons'
);
