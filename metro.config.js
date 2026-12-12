const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Use the local icon implementation for the app's root @expo/vector-icons
// import on native. Do not redirect package-internal paths: those are distinct
// modules and must not be resolved to this component.
const localVectorIcons = path.resolve(__dirname, 'src/components/icons.ts');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@expo/vector-icons' && platform !== 'web') {
    return context.resolveRequest(context, localVectorIcons, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
