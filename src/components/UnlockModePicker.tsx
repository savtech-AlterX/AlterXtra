import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '../theme/useAppTheme';
import type { AppTheme } from '../theme/useAppTheme';

export type LockMode = 'date' | 'consistency';

export const DEFAULT_UNLOCK_LOGS = 5;
const MIN_UNLOCK_LOGS = 1;
const MAX_UNLOCK_LOGS = 30;

type Props = {
  mode: LockMode;
  onModeChange: (mode: LockMode) => void;
  logCount: number;
  onLogCountChange: (count: number) => void;
  /** The date field, shown while unlocking on a date. */
  children: React.ReactNode;
};

/** How a letter or video to your future self unlocks: on a date, or by logging. */
export function UnlockModePicker({ mode, onModeChange, logCount, onLogCountChange, children }: Props) {
  const { colors, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);

  const adjust = (delta: number) =>
    onLogCountChange(Math.max(MIN_UNLOCK_LOGS, Math.min(MAX_UNLOCK_LOGS, logCount + delta)));

  const option = (value: LockMode, label: string, accessibilityLabel: string) => (
    <Pressable
      style={[styles.modeButton, mode === value && styles.modeButtonActive]}
      onPress={() => onModeChange(value)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: mode === value }}
    >
      <Text style={[styles.modeLabel, mode === value && styles.modeLabelActive]}>{label}</Text>
    </Pressable>
  );

  return (
    <>
      <View style={styles.modeRow}>
        {option('date', 'ON A DATE', 'Unlock on a date')}
        {option('consistency', 'BY LOG ENTRIES', 'Unlock by log entries')}
      </View>

      {mode === 'date' ? (
        children
      ) : (
        <>
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => adjust(-1)}
              accessibilityRole="button"
              accessibilityLabel="Fewer log entries required"
              style={styles.stepperButton}
            >
              <Ionicons name="chevron-back" size={18} color={colors.glow} style={iconGlow} />
            </Pressable>
            <Text style={styles.stepperValue}>{logCount}</Text>
            <Pressable
              onPress={() => adjust(1)}
              accessibilityRole="button"
              accessibilityLabel="More log entries required"
              style={styles.stepperButton}
            >
              <Ionicons name="chevron-forward" size={18} color={colors.glow} style={iconGlow} />
            </Pressable>
          </View>
          <Text style={styles.hint}>
            Locked until you've logged {logCount} Log Book {logCount === 1 ? 'entry' : 'entries'} after sealing this — no
            calendar, just showing up.
          </Text>
        </>
      )}
    </>
  );
}

const makeStyles = ({ colors, typography, glowShadow }: AppTheme) =>
  StyleSheet.create({
    hint: {
      fontFamily: typography.bodyMuted.fontFamily,
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 17,
    },
    modeRow: {
      flexDirection: 'row',
      gap: 10,
    },
    modeButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.borderDim,
      alignItems: 'center',
    },
    modeButtonActive: {
      borderColor: colors.glowStrong,
      backgroundColor: colors.glowDim,
    },
    modeLabel: {
      fontFamily: typography.label.fontFamily,
      fontSize: 11,
      letterSpacing: 1,
      color: colors.textMuted,
    },
    modeLabelActive: {
      color: colors.glowStrong,
    },
    stepperRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      marginTop: 6,
    },
    stepperButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      boxShadow: `0px 0px 7px ${colors.halo}`,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepperValue: {
      fontFamily: typography.cardTitle.fontFamily,
      fontSize: 28,
      color: colors.textPrimary,
      minWidth: 50,
      textAlign: 'center',
      ...glowShadow,
    },
  });
