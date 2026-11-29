const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Route app imports of @expo/vector-icons to icon sets backed by local font assets.
// The upstream package's bundled Fonts directory was causing Metro ENOTDIR errors
// when copying node_modules assets into the iOS .app bundle.
const localVectorIcons = path.resolve(__dirname, 'src/components/icons.ts');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@expo/vector-icons') {
    return context.resolveRequest(context, localVectorIcons, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
