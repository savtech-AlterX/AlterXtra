const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Native builds use local icon components and locally bundled fonts.
// Redirect the package root AND any internal font/glyphmap paths: otherwise
// Metro can still collect @expo/vector-icons' original Fonts directory as
// an app asset even when the package root is aliased.
const localVectorIcons = path.resolve(__dirname, 'src/components/icons.ts');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isVectorIconsModule =
    moduleName === '@expo/vector-icons' ||
    moduleName.startsWith('@expo/vector-icons/') ||
    moduleName === 'react-native-vector-icons' ||
    moduleName.startsWith('react-native-vector-icons/');

  if (isVectorIconsModule && platform !== 'web') {
    return context.resolveRequest(context, localVectorIcons, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
