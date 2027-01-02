import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { GlowButton } from '../src/components/GlowButton';
import { GlowCard } from '../src/components/GlowCard';
import { HudScreen } from '../src/components/HudScreen';
import { HudTextInput } from '../src/components/HudTextInput';
import { StackHeader } from '../src/components/StackHeader';
import { confirmDestructive } from '../src/lib/confirm';
import { FREE_HABIT_LIMIT, habitLimitReached } from '../src/lib/entitlements';
import { successRate, todaysCheckIn } from '../src/lib/habitCheckIns';
import { useAppData } from '../src/store/AppDataContext';
import { HabitReprogram } from '../src/store/types';
import { useWinFlash } from '../src/store/WinFlashContext';
import { useAppTheme, useThemedStyles } from '../src/theme/useAppTheme';
import type { AppTheme } from '../src/theme/useAppTheme';

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function CheckInRow({ habit }: { habit: HabitReprogram }) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const { data, addHabitCheckIn, updateHabitCheckIn, deleteHabitCheckIn } = useAppData();
  const winFlash = useWinFlash();
  const [editing, setEditing] = useState(false);
  const today = todaysCheckIn(data.habitCheckIns, habit.id);
  const { followed, total } = successRate(data.habitCheckIns, habit.id);

  function answer(followedThrough: boolean) {
    if (today) updateHabitCheckIn(today.id, followedThrough);
    else addHabitCheckIn(habit.id, followedThrough);
    // Celebrate a yes once, not when re-confirming one already given.
    if (followedThrough && !today?.followedThrough) winFlash();
    setEditing(false);
  }

  return (
    <View style={styles.checkInBlock}>
      {today && !editing ? (
        <View style={styles.checkInPrompt}>
          <View style={styles.checkedInRow}>
            <Ionicons
              name={today.followedThrough ? 'checkmark-circle' : 'close-circle'}
              size={16}
              color={today.followedThrough ? colors.success : colors.danger}
            />
            <Text style={[styles.checkedInText, !today.followedThrough && { color: colors.danger }]}>
              {today.followedThrough ? 'Followed through today' : 'Not today'}
            </Text>
          </View>
          <View style={styles.checkInButtons}>
            <Pressable
              style={styles.checkInButton}
              onPress={() => setEditing(true)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Edit today's answer"
            >
              <Text style={styles.checkInEditText}>EDIT</Text>
            </Pressable>
            <Pressable
              style={[styles.checkInButton, styles.checkInNo]}
              onPress={() => deleteHabitCheckIn(today.id)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Delete today's answer"
            >
              <Text style={styles.checkInNoText}>DELETE</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.checkInPrompt}>
          <Text style={styles.checkInQuestion}>Did you follow through today?</Text>
          <View style={styles.checkInButtons}>
            <Pressable
              style={[styles.checkInButton, styles.checkInYes]}
              onPress={() => answer(true)}
              accessibilityRole="button"
              accessibilityLabel="Yes, I followed through today"
            >
              <Text style={styles.checkInYesText}>YES</Text>
            </Pressable>
            <Pressable
              style={[styles.checkInButton, styles.checkInNo]}
              onPress={() => answer(false)}
              accessibilityRole="button"
              accessibilityLabel="No, I did not follow through today"
            >
              <Text style={styles.checkInNoText}>NO</Text>
            </Pressable>
          </View>
        </View>
      )}
      {total > 0 && (
        <Text style={styles.successRate}>
          {followed}/{total} days followed through
        </Text>
      )}
    </View>
  );
}

function ReprogrammedHabitCard({ habit }: { habit: HabitReprogram }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <GlowCard style={styles.entry}>
      <Text style={styles.entryDate}>{formatDate(habit.createdAt)}</Text>
      <Text style={styles.entryTitle}>{habit.trigger}</Text>
      <Text style={styles.entryBody}>→ {habit.replacement}</Text>
      {!!habit.identityStatement && <Text style={styles.entryIdentity}>"{habit.identityStatement}"</Text>}
      <CheckInRow habit={habit} />
    </GlowCard>
  );
}

export default function HabitReprogramming() {
  const { colors, typography } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { data, addHabitReprogram, deleteHabitReprogram } = useAppData();
  const [trigger, setTrigger] = useState('');
  const [oldHabit, setOldHabit] = useState('');
  const [replacement, setReplacement] = useState('');
  const [reward, setReward] = useState('');
  const [identityStatement, setIdentityStatement] = useState('');

  const atLimit = habitLimitReached(data.habitReprograms.length);
  const canSave = !atLimit && trigger.trim().length > 0 && replacement.trim().length > 0;

  function save() {
    if (!canSave) return;
    addHabitReprogram(
      trigger.trim(),
      oldHabit.trim(),
      replacement.trim(),
      reward.trim(),
      identityStatement.trim()
    );
    setTrigger('');
    setOldHabit('');
    setReplacement('');
    setReward('');
    setIdentityStatement('');
  }

  return (
    <HudScreen scroll={false} style={styles.noPad}>
      {/* A FlatList so a long reprogramming history stays smooth instead of
          every habit rendering into one giant ScrollView. */}
      <FlatList
        data={data.habitReprograms}
        keyExtractor={(h) => h.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <StackHeader title="HABIT REPROGRAMMING" />

            <Text style={typography.label}>TRIGGER</Text>
            <HudTextInput
              placeholder="e.g. Feeling stressed after work"
              value={trigger}
              onChangeText={setTrigger}
              accessibilityLabel="Trigger"
            />

            <Text style={[typography.label, styles.spacer]}>OLD HABIT</Text>
            <HudTextInput
              placeholder="e.g. Doom-scrolling for hours"
              value={oldHabit}
              onChangeText={setOldHabit}
              accessibilityLabel="Old habit"
            />

            <Text style={[typography.label, styles.spacer]}>REPLACEMENT</Text>
            <HudTextInput
              placeholder="e.g. Reset by sitting with thoughts and complete one small goal before entertainment"
              value={replacement}
              onChangeText={setReplacement}
              accessibilityLabel="Replacement"
            />

            <Text style={[typography.label, styles.spacer]}>REWARD</Text>
            <HudTextInput
              placeholder="e.g. Starts a momentum cycle for achievement and no guilt for consumption"
              value={reward}
              onChangeText={setReward}
              accessibilityLabel="Reward"
            />

            <Text style={[typography.label, styles.spacer]}>IDENTITY STATEMENT</Text>
            <HudTextInput
              placeholder="e.g. I follow through on what I commit to."
              value={identityStatement}
              onChangeText={setIdentityStatement}
              accessibilityLabel="Identity statement"
            />

            {atLimit ? (
              <Pressable
                onPress={() => router.push('/alter-xtra')}
                style={styles.limitNotice}
                accessibilityRole="button"
                accessibilityLabel={`Free plan limit of ${FREE_HABIT_LIMIT} habits reached. See Alter-Xtra.`}
              >
                <Text style={styles.limitText}>
                  Free plan is limited to {FREE_HABIT_LIMIT} habits at once. Alter-Xtra removes the limit.
                </Text>
                <Text style={styles.limitLink}>SEE ALTER-XTRA →</Text>
              </Pressable>
            ) : (
              <GlowButton label="SAVE HABIT" onPress={save} disabled={!canSave} style={styles.spacer} />
            )}

            {data.habitReprograms.length > 0 && (
              <Text style={[typography.label, styles.spacer]}>REPROGRAMMED HABITS</Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Swipeable
            overshootRight={false}
            renderRightActions={() => (
              <Pressable
                style={styles.deleteAction}
                onPress={() =>
                  confirmDestructive('Delete habit?', 'Past check-ins stay in your history. You can get it back from Recently Deleted in Settings for 30 days.', 'Delete', () =>
                    deleteHabitReprogram(item.id)
                  )
                }
                accessibilityRole="button"
                accessibilityLabel={`Delete habit: ${item.trigger}`}
              >
                <Text style={styles.deleteActionText}>DELETE</Text>
              </Pressable>
            )}
          >
            <ReprogrammedHabitCard habit={item} />
          </Swipeable>
        )}
      />
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow, iconGlow }: AppTheme) =>
  StyleSheet.create({
  noPad: {
    padding: 0,
    gap: 0,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  headerBlock: {
    gap: 16,
  },
  spacer: {
    marginTop: 6,
  },
  limitNotice: {
    marginTop: 6,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: `0px 0px 7px ${colors.halo}`,
    backgroundColor: colors.panelSolid,
    gap: 6,
  },
  limitText: {
    fontFamily: typography.body.fontFamily,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  limitLink: {
    fontFamily: typography.label.fontFamily,
    color: colors.glow,
    fontSize: 12,
    letterSpacing: 1,
  },
  deleteAction: {
    width: 86,
    marginLeft: 8,
    borderRadius: 14,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionText: {
    fontFamily: typography.label.fontFamily,
    fontSize: 9,
    letterSpacing: 1,
    color: '#ffffff',
  },
  entry: {
    gap: 6,
  },
  entryDate: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    color: colors.glow,
    letterSpacing: 1,
  },
  entryTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 16,
    color: colors.textPrimary,
    ...glowShadow,
  },
  entryBody: {
    fontFamily: typography.body.fontFamily,
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  entryIdentity: {
    fontFamily: typography.body.fontFamily,
    fontStyle: 'italic',
    color: colors.glow,
    fontSize: 14,
    lineHeight: 20,
  },
  checkInBlock: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderDim,
    gap: 6,
  },
  checkInPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  checkInQuestion: {
    flex: 1,
    fontFamily: typography.bodyMuted.fontFamily,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  checkInButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  checkInButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkInEditText: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.glow,
  },
  checkInYes: {
    borderColor: colors.success,
    backgroundColor: 'rgba(63, 224, 138, 0.1)',
  },
  checkInYesText: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.success,
  },
  checkInNo: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(255, 77, 94, 0.1)',
  },
  checkInNoText: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.danger,
  },
  checkedInRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkedInText: {
    flexShrink: 1,
    fontFamily: typography.bodyMuted.fontFamily,
    fontSize: 13,
    lineHeight: 19,
    color: colors.success,
  },
  successRate: {
    fontFamily: typography.bodyMuted.fontFamily,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
});
