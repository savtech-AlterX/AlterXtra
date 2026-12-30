import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';

// This screen is Queen Savannah's own design, sliced into title, seven tiles
// and continue button. Sizes and positions are in the design's pixels and are
// scaled to the phone's width; the spare height is shared out between rows.
const DESIGN_WIDTH = 1376;
const TITLE = { source: require('../../assets/choose-icon/title.png'), width: 1376, height: 165 };
const CONTINUE = { source: require('../../assets/choose-icon/continue.png'), width: 1156, height: 174 };
const TILES = {
  'male': { source: require('../../assets/choose-icon/male.png'), width: 437, height: 435 },
  'female': { source: require('../../assets/choose-icon/female.png'), width: 437, height: 435 },
  'male-mohawk': { source: require('../../assets/choose-icon/male-mohawk.png'), width: 407, height: 426 },
  'mystery': { source: require('../../assets/choose-icon/mystery.png'), width: 413, height: 419 },
  'female-curly': { source: require('../../assets/choose-icon/female-curly.png'), width: 408, height: 426 },
  'male-curly': { source: require('../../assets/choose-icon/male-curly.png'), width: 437, height: 439 },
  'male-slick': { source: require('../../assets/choose-icon/male-slick.png'), width: 437, height: 439 },
} as const;
const LEFT: Record<AppIconChoice, number> = { 'male': 191, 'female': 777, 'male-mohawk': 60, 'mystery': 495, 'female-curly': 936, 'male-curly': 191, 'male-slick': 777 };

const ROWS: AppIconChoice[][] = [
  ['male', 'female'],
  ['male-mohawk', 'mystery', 'female-curly'],
  ['male-curly', 'male-slick'],
];

export default function ChooseIcon() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { data, setOnboardingDraft } = useAppData();
  // Resume a choice already made before a force-quit.
  const [selected, setSelected] = useState<AppIconChoice>(data.onboardingDraft?.icon ?? 'mystery');
  const { width } = useWindowDimensions();
  const pageWidth = Math.min(width, 500);
  const scale = pageWidth / DESIGN_WIDTH;
  const sized = (art: { width: number; height: number }) => ({
    width: art.width * scale,
    height: art.height * scale,
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Image
          source={TITLE.source}
          style={sized(TITLE)}
          accessible
          accessibilityRole="header"
          accessibilityLabel="Choose an icon for your app"
        />

        {ROWS.map((row) => (
          <View key={row[0]} style={[styles.row, { width: pageWidth }]}>
            {row.map((opt, i) => {
              const isSelected = selected === opt;
              const previousEnd = i === 0 ? 0 : LEFT[row[i - 1]] + TILES[row[i - 1]].width;
              return (
                <Pressable
                  key={opt}
                  onPress={() => {
                    setSelected(opt);
                    setOnboardingDraft({ icon: opt });
                  }}
                  style={{ marginLeft: (LEFT[opt] - previousEnd) * scale }}
                  accessibilityRole="button"
                  accessibilityLabel={`${opt} icon`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <Image source={TILES[opt].source} style={sized(TILES[opt])} />
                  {isSelected && <View pointerEvents="none" style={styles.selected} />}
                </Pressable>
              );
            })}
          </View>
        ))}

        <Pressable
          onPress={() => {
            setOnboardingDraft({ icon: selected });
            router.push({ pathname: '/onboarding/account', params: { icon: selected, mode } });
          }}
          accessibilityRole="button"
          accessibilityLabel="Continue"
        >
          <Image source={CONTINUE.source} style={sized(CONTINUE)} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Always black, whatever the theme: the artwork is drawn on black.
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  row: {
    flexDirection: 'row',
  },
  selected: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#cfe4ff',
    backgroundColor: 'rgba(22, 104, 255, 0.16)',
  },
});
