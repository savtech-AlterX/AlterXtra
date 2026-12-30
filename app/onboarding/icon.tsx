import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ImageStyle, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GlowButton } from '../../src/components/GlowButton';
import { HudScreen } from '../../src/components/HudScreen';
import { markSource } from '../../src/lib/avatar';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';
import { fonts } from '../../src/theme/typography';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

// A more saturated, deliberately "brand blue" than the default theme's glow
// accent (#3da8f5) — just for this screen's CONTINUE button, which reads as
// a touch pale/washed-out at its usual glow-tinted opacity next to a solid
// fill. Chakra Petch (SIL Open Font License, cleared for commercial use —
// see src/theme/typography.ts) instead of the LCD family here specifically,
// per a request to not have this one button ride on the display font.
const CONTINUE_BLUE = '#0B84F3';

// Two, three, two, with 'mystery' in the centre, matching the 7-card design.
const OPTIONS: AppIconChoice[][] = [
  ['male', 'female'],
  ['male-mohawk', 'mystery', 'female-curly'],
  ['male-curly', 'male-slick'],
];

// Sourced from the same markSource() every other identity-mark spot uses
// (home hero, lock screen, Identities list), instead of a copy of the asset
// list kept just for this screen — that duplication is what let 'mystery'
// drift out of sync with the real glow art shown everywhere else.
function IconGlyph({ option }: { option: AppIconChoice }) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const { source, tint } = markSource(option);
  return (
    <Image
      source={source}
      resizeMode="contain"
      style={[styles.glyphImage, tint ? ({ tintColor: colors.glow } as ImageStyle) : null]}
    />
  );
}

export default function ChooseIcon() {
  const { typography } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  // Three cards fit across the middle row inside the screen's 20pt padding.
  const { width } = useWindowDimensions();
  const cardSize = Math.min(Math.floor((width - 60) / 3), 130);
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { data, setOnboardingDraft } = useAppData();
  // Resume a choice already made before a force-quit, instead of starting
  // this pick over from scratch every time onboarding is re-entered.
  const [selected, setSelected] = useState<AppIconChoice>(data.onboardingDraft?.icon ?? 'mystery');

  return (
    <HudScreen style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.screenTitle, styles.title]}>
          CHOOSE AN ICON{'\n'}FOR YOUR APP
        </Text>
      </View>

      <View style={styles.grid}>
        {OPTIONS.map((rowOptions, i) => {
          return (
            <View key={i} style={styles.row}>
              {rowOptions.map((opt) => {
                const isSelected = selected === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      setSelected(opt);
                      setOnboardingDraft({ icon: opt });
                    }}
                    style={[
                      styles.box,
                      { width: cardSize, height: cardSize },
                      isSelected && styles.boxSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${opt} icon`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <IconGlyph option={opt} />
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <GlowButton
          label="CONTINUE"
          icon={<Ionicons name="arrow-forward" size={16} color="#ffffff" />}
          backgroundColor={CONTINUE_BLUE}
          labelFontFamily={fonts.bodyBold}
          onPress={() => {
            setOnboardingDraft({ icon: selected });
            router.push({ pathname: '/onboarding/account', params: { icon: selected, mode } });
          }}
        />
      </View>
    </HudScreen>
  );
}

const makeStyles = ({ colors }: AppTheme) =>
  StyleSheet.create({
  // Trims HudScreen's default 40pt bottom padding and 16pt inter-block gap
  // (sized for shorter screens) down to what these three larger blocks
  // actually need, to keep a typical phone from needing to scroll at all.
  screen: {
    gap: 10,
    paddingBottom: 20,
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
  },
  // This screen's header is centered (unlike the left-aligned screenTitle
  // used everywhere else), so the shared style still needs a text-align
  // override to sit right in that layout.
  title: {
    textAlign: 'center',
  },
  // Packed right under the title at their natural size (not flex:1 +
  // centered, which splits the leftover space into a gap above the cards
  // and another below) — the button just follows after, with normal flow
  // spacing rather than being force-pinned to the bottom, since the screen
  // scrolls now if a smaller device needs it.
  grid: {
    flexGrow: 1,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  // Square cards, all the same size; the art carries its own glowing ring.
  box: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.panelSolid,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  boxSelected: {
    borderColor: colors.glowStrong,
    shadowColor: colors.glow,
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  glyphImage: {
    width: '94%',
    height: '94%',
  },
  footer: {
    marginTop: 4,
    gap: 16,
  },
});
