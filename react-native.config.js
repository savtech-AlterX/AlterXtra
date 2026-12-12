// The app uses its local icon implementation and embeds the required fonts
// from assets/fonts via expo-font. Do not also copy the package's vendor fonts
// into the iOS target through React Native autolinking.
module.exports = {
  dependencies: {
    '@expo/vector-icons': {
      platforms: {
        ios: null,
      },
    },
    'react-native-vector-icons': {
      platforms: {
        ios: null,
      },
    },
  },
};
