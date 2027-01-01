import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { DimensionValue, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';

// Queen Savannah's finished design for this screen, used as-is: the title,
// cards and CONTINUE button are all part of the artwork. The code only lays
// invisible tap targets over it and lights up the chosen card.
const ART = require('../../assets/choose-icon.jpg');
const ART_WIDTH = 1376;
const ART_HEIGHT = 1824;

type Box = { left: number; top: number; right: number; bottom: number };

// Measured in the artwork's own pixels, at each card's drawn border.
const CARDS: { option: AppIconChoice; label: string; box: Box }[] = [
  { option: 'male', label: 'Short cropped hair', box: { left: 205, top: 203, right: 614, bottom: 611 } },
  { option: 'female', label: 'Long wavy hair', box: { left: 791, top: 203, right: 1201, bottom: 611 } },
  { option: 'male-mohawk', label: 'Short curly hair', box: { left: 74, top: 664, right: 454, bottom: 1063 } },
  { option: 'mystery', label: 'Mystery', box: { left: 509, top: 675, right: 897, bottom: 1066 } },
  { option: 'female-curly', label: 'Long curly hair', box: { left: 951, top: 664, right: 1331, bottom: 1063 } },
  { option: 'male-tousled', label: 'Tousled hair', box: { left: 205, top: 1116, right: 614, bottom: 1527 } },
  { option: 'male-slick', label: 'Slicked-back hair', box: { left: 791, top: 1116, right: 1201, bottom: 1527 } },
];
const CONTINUE_BOX: Box = { left: 137, top: 1620, right: 1268, bottom: 1766 };

// Percentages rather than points, so every target stays locked to the
// artwork at whatever size it's drawn.
function place({ left, top, right, bottom }: Box) {
  const pct = (n: number, of: number) => `${(n / of) * 100}%` as DimensionValue;
  return {
    position: 'absolute',
    left: pct(left, ART_WIDTH),
    top: pct(top, ART_HEIGHT),
    width: pct(right - left, ART_WIDTH),
    height: pct(bottom - top, ART_HEIGHT),
  } as const;
}

export default function ChooseIcon() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { data, setOnboardingDraft } = useAppData();
  // Resume a choice already made before a force-quit, instead of starting
  // this pick over from scratch every time onboarding is re-entered.
  const [selected, setSelected] = useState<AppIconChoice>(data.onboardingDraft?.icon ?? 'mystery');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.art}>
          <Image
            source={ART}
            style={styles.image}
            resizeMode="contain"
            accessible
            accessibilityRole="header"
            accessibilityLabel="Choose an icon for your app"
          />
          {CARDS.map(({ option, label, box }) => {
            const isSelected = selected === option;
            return (
              <Pressable
                key={option}
                onPress={() => {
                  setSelected(option);
                  setOnboardingDraft({ icon: option });
                }}
                style={[place(box), styles.card, isSelected && styles.cardSelected]}
                accessibilityRole="button"
                accessibilityLabel={`${label} icon`}
                accessibilityState={{ selected: isSelected }}
              />
            );
          })}
          <Pressable
            onPress={() => {
              setOnboardingDraft({ icon: selected });
              router.push({ pathname: '/onboarding/identity', params: { icon: selected, mode } });
            }}
            hitSlop={8}
            style={({ pressed }) => [place(CONTINUE_BOX), styles.continue, pressed && styles.continuePressed]}
            accessibilityRole="button"
            accessibilityLabel="Continue"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Fixed colors, not the live theme's: these have to match the artwork, which
// is always electric blue on pure black.
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  art: {
    width: '100%',
    maxWidth: 520,
    aspectRatio: ART_WIDTH / ART_HEIGHT,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  card: {
    borderRadius: 16,
  },
  // Every card already glows in the artwork, so the chosen one has to go
  // clearly past that: a white-hot border, a blue wash and a wider halo.
  cardSelected: {
    borderWidth: 3,
    borderColor: '#eaf6ff',
    backgroundColor: 'rgba(15, 134, 255, 0.14)',
    boxShadow: '0 0 22px 4px rgba(15, 134, 255, 0.95)',
  },
  continue: {
    borderRadius: 999,
  },
  continuePressed: {
    backgroundColor: 'rgba(15, 134, 255, 0.35)',
  },
});
