import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlowCard } from '../../src/components/GlowCard';
import { HudScreen } from '../../src/components/HudScreen';
import { StackHeader } from '../../src/components/StackHeader';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

// Only the choice lives here. Each answer opens its own form screen.
export default function LogTodayChoice() {
  const { colors, typography, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();

  return (
    <HudScreen>
      <StackHeader title="LOG TODAY" />
      <Text style={typography.label}>WERE YOU ALIGNED TODAY?</Text>
      <GlowCard style={styles.option} onPress={() => router.push('/logbook/new-aligned')}>
        <View style={styles.optionText}>
          <Text style={typography.cardTitle}>ALIGNED</Text>
          <Text style={typography.bodyMuted}>I acted like who I'm becoming</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.success} style={iconGlow} />
      </GlowCard>
      <GlowCard style={styles.option} onPress={() => router.push('/logbook/new-misaligned')}>
        <View style={styles.optionText}>
          <Text style={typography.cardTitle}>MISALIGNED</Text>
          <Text style={typography.bodyMuted}>I drifted, and I want to correct it</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.glow} style={iconGlow} />
      </GlowCard>
    </HudScreen>
  );
}

const makeStyles = (_: AppTheme) =>
  StyleSheet.create({
    option: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    optionText: { flex: 1, gap: 4 },
  });
