const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Native builds use local icon components with fonts embedded by expo-font.
// Web continues to use the stock @expo/vector-icons implementation.
const localVectorIcons = path.resolve(__dirname, 'src/components/icons.ts');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@expo/vector-icons' && platform !== 'web') {
    return context.resolveRequest(context, localVectorIcons, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
