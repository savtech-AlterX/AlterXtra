import createIconSet from '@expo/vector-icons/createIconSet';

// Keep the official Expo glyph maps and icon component API, but use local font files.
// Metro no longer needs to copy icon fonts from the nested node_modules Fonts folder.
const IoniconsGlyphMap = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json');
const MaterialCommunityIconsGlyphMap = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');

export const Ionicons = createIconSet(
  IoniconsGlyphMap,
  'ionicons',
  require('../../assets/fonts/Ionicons.ttf')
);

export const MaterialCommunityIcons = createIconSet(
  MaterialCommunityIconsGlyphMap,
  'material-community',
  require('../../assets/fonts/MaterialCommunityIcons.ttf')
);
