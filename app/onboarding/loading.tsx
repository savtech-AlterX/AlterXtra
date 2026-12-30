import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';

// Queen Savannah's finished loading artwork, used as-is — all the text is
// part of the image.
const ART = require('../../assets/loading-team.jpg');
const HOLD_MS = 3000;

export default function Loading() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/onboarding/reveal'), HOLD_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      {/* `contain`, not `cover`: the frame and the outer figures run right to
          the artwork's edges, so any crop would cut into them. */}
      <Image
        source={ART}
        style={styles.art}
        resizeMode="contain"
        accessible
        accessibilityLabel="Loading. It's not about what action needs taking, it's about who's taking it. Live avatars coming out soon."
      />
    </View>
  );
}

// Pure black to match the artwork's own background, whatever the theme.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  art: {
    width: '100%',
    height: '100%',
  },
});
