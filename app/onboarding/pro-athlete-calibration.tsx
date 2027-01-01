import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlowButton } from '../../src/components/GlowButton';
import { HudScreen } from '../../src/components/HudScreen';
import { HudTextInput } from '../../src/components/HudTextInput';
import { IdentityMarkRing } from '../../src/components/IdentityMarkRing';
import { wordmarkSource } from '../../src/lib/avatar';
import { useAppData } from '../../src/store/AppDataContext';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

export default function ProAthleteCalibration() {
  const { colors, typography, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { data, setIdentity } = useAppData();
  const [why, setWhy] = useState(data.identity?.proAthleteWhy ?? '');

  function continueOnboarding() {
    if (data.identity) {
      setIdentity({ ...data.identity, proAthleteWhy: why.trim() });
    }
    if (mode === 'add') router.replace('/(tabs)');
    else router.push('/onboarding/loading');
  }

  return (
    <HudScreen style={styles.screen}>
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back">
        <Ionicons name="chevron-back" size={23} color={colors.glow} style={iconGlow} />
      </Pressable>

      <View style={styles.brand}>
        <IdentityMarkRing size={76} icon="mystery" />
        <Image source={wordmarkSource()} resizeMode="contain" style={styles.wordmark} />
        <Text style={styles.brandCaption}>IDENTITY TRANSFORMATION</Text>
      </View>

      <View style={styles.heading}>
        <Text style={typography.screenTitle}>PRO ATHLETE CALIBRATION</Text>
        <Text style={styles.question}>Why do you want to become this?</Text>
      </View>

      <HudTextInput
        multiline
        numberOfLines={10}
        placeholder="Write here..."
        value={why}
        onChangeText={setWhy}
        accessibilityLabel="Why do you want to become a Pro Athlete?"
        style={styles.answer}
      />

      <View style={styles.footer}>
        <GlowButton
          label="CONTINUE"
          icon={<Ionicons name="arrow-forward" size={17} color="#ffffff" />}
          onPress={continueOnboarding}
        />
      </View>
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, iconGlow }: AppTheme) =>
  StyleSheet.create({
    screen: {
      gap: 18,
      paddingTop: 6,
      paddingBottom: 20,
    },
    back: {
      alignSelf: 'flex-start',
      padding: 5,
    },
    brand: {
      alignItems: 'center',
      gap: 5,
    },
    wordmark: {
      width: 188,
      height: 70,
      marginBottom: -8,
    },
    brandCaption: {
      fontFamily: typography.label.fontFamily,
      fontSize: 9,
      color: colors.glow,
      letterSpacing: 3,
    },
    heading: {
      alignItems: 'center',
      gap: 9,
      marginTop: 6,
    },
    question: {
      fontFamily: typography.body.fontFamily,
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    answer: {
      minHeight: 270,
      paddingHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 18,
      lineHeight: 24,
      fontSize: 16,
    },
    footer: {
      marginTop: 'auto',
    },
  });
