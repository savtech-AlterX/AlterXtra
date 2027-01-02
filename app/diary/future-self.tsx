import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { GlowButton } from '../../src/components/GlowButton';
import { GlowCard } from '../../src/components/GlowCard';
import { HudScreen } from '../../src/components/HudScreen';
import { HudTextInput } from '../../src/components/HudTextInput';
import { StackHeader } from '../../src/components/StackHeader';
import { DEFAULT_UNLOCK_LOGS, LockMode, UnlockModePicker } from '../../src/components/UnlockModePicker';
import { XtraLockedCard } from '../../src/components/XtraLockedCard';
import { confirmDestructive } from '../../src/lib/confirm';
import { useAlterXtra } from '../../src/lib/entitlements';
import { isFutureSelfUnlocked, isLetterLocked, logEntriesSince, sortBySchedule, sortLettersBySchedule } from '../../src/lib/futureSelfUnlock';
import { useAppData } from '../../src/store/AppDataContext';
import { FutureSelfVideo, LogEntry } from '../../src/store/types';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(s: string) {
  if (!DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  // new Date() silently rolls invalid days (e.g. Feb 30) into the next
  // month rather than rejecting them — round-tripping catches that.
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

type Sealed = Pick<FutureSelfVideo, 'createdAt' | 'lockMode' | 'unlockAfterLogEntries'>;

function logProgress(item: Sealed, logEntries: LogEntry[]) {
  const target = item.unlockAfterLogEntries ?? 1;
  return { target, done: Math.min(logEntriesSince(logEntries, item.createdAt), target) };
}

function lockStatusLabel(item: Sealed, date: string | undefined, logEntries: LogEntry[]) {
  if (item.lockMode === 'consistency') {
    const { target, done } = logProgress(item, logEntries);
    return `LOCKED · ${done}/${target} LOGS`;
  }
  return `LOCKED UNTIL ${date}`;
}

function DeleteButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.6 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={12}
    >
      <Ionicons name="trash-outline" size={18} color={colors.danger} />
    </Pressable>
  );
}

type Mode = 'letters' | 'video' | 'sealed';

const MODES: { mode: Mode; label: string }[] = [
  { mode: 'letters', label: 'LETTERS' },
  { mode: 'video', label: 'VIDEO' },
  { mode: 'sealed', label: 'SEALED' },
];

function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.toggleRow}>
      {MODES.map(({ mode: m, label }) => (
        <Pressable
          key={m}
          style={[styles.toggleButton, mode === m && styles.toggleButtonActive]}
          onPress={() => onChange(m)}
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === m }}
        >
          <Text style={[styles.toggleLabel, mode === m && styles.toggleLabelActive]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function LettersPanel({ onSealed }: { onSealed: () => void }) {
  const { colors, typography, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { addFutureSelfLetter } = useAppData();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [lockMode, setLockMode] = useState<LockMode>('date');
  const [unlockLogs, setUnlockLogs] = useState(DEFAULT_UNLOCK_LOGS);
  const dateEntered = unlockDate.trim().length > 0;
  const dateValid = !dateEntered || isValidDateString(unlockDate.trim());
  const canSave = !!body.trim() && (lockMode === 'consistency' || dateValid);

  function save() {
    if (!canSave) return;
    if (lockMode === 'consistency') {
      addFutureSelfLetter(title.trim(), body.trim(), undefined, unlockLogs);
    } else {
      addFutureSelfLetter(title.trim(), body.trim(), dateEntered ? unlockDate.trim() : undefined);
    }
    setTitle('');
    setBody('');
    setUnlockDate('');
    onSealed();
  }

  function discard() {
    setTitle('');
    setBody('');
    setUnlockDate('');
    router.back();
  }

  return (
    <>
      <Text style={typography.label}>LETTER TITLE (OPTIONAL)</Text>
      <HudTextInput
        placeholder="e.g. One year from now..."
        value={title}
        onChangeText={setTitle}
        accessibilityLabel="Letter title, optional"
      />

      <Text style={[typography.label, styles.spacer]}>YOUR LETTER</Text>
      <HudTextInput
        placeholder="Write your letter to your future self..."
        value={body}
        onChangeText={setBody}
        multiline
        accessibilityLabel="Your letter"
      />

      <Text style={[typography.label, styles.spacer]}>WHEN DOES IT UNLOCK?</Text>
      <UnlockModePicker mode={lockMode} onModeChange={setLockMode} logCount={unlockLogs} onLogCountChange={setUnlockLogs}>
        <HudTextInput
          placeholder="Unlock date, e.g. 2027-06-01"
          value={unlockDate}
          onChangeText={setUnlockDate}
          accessibilityLabel="Unlock date, optional, format year-month-day"
        />
        {dateEntered && !dateValid ? (
          <Text style={[styles.hint, { color: colors.danger }]}>Enter a real date as YYYY-MM-DD.</Text>
        ) : (
          <Text style={styles.hint}>
            {dateEntered ? 'Sealed and hidden until this date.' : 'Leave blank to read it back whenever you want.'}
          </Text>
        )}
      </UnlockModePicker>

      <GlowButton
        label="SEAL LETTER"
        onPress={save}
        disabled={!canSave}
        style={styles.spacer}
        icon={<Ionicons name="lock-closed" size={14} color="#ffffff" style={iconGlow} />}
      />
      <GlowButton
        label="DISCARD"
        variant="outline"
        labelColor={colors.danger}
        style={styles.discardButton}
        onPress={discard}
      />
    </>
  );
}

function VideoPanel() {
  const { iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();

  return (
    <>
      <GlowButton
        label="RECORD A VIDEO MESSAGE"
        icon={<Ionicons name="videocam" size={16} color="#ffffff" style={iconGlow} />}
        onPress={() => router.push('/diary/future-self-video/new')}
      />

      <Text style={styles.hint}>
        Record yourself a message and choose when it unlocks. Your future self answers back.
      </Text>
    </>
  );
}

// Everything already sealed, kept apart from the two places you make things.
function SealedPanel() {
  const { colors, typography, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { data, deleteFutureSelfLetter, deleteFutureSelfVideo } = useAppData();

  function confirmDeleteLetter(id: string) {
    confirmDestructive('Delete this letter?', 'You can get it back from Recently Deleted in Settings for 30 days.', 'Delete', () =>
      deleteFutureSelfLetter(id)
    );
  }

  function confirmDeleteVideo(id: string) {
    confirmDestructive(
      'Delete this video?',
      'You can get it back from Recently Deleted in Settings for 30 days.',
      'Delete',
      () => deleteFutureSelfVideo(id)
    );
  }

  return (
    <>
      <Text style={typography.label}>SEALED LETTERS</Text>
      <View style={styles.list}>
        {data.futureSelfLetters.length === 0 && (
          <EmptyState
            compact
            icon="mail-outline"
            title="NO LETTERS SEALED"
            body="Write to the person you're becoming. Sealed letters stay here waiting for you."
          />
        )}
        {sortLettersBySchedule(data.futureSelfLetters, data.logEntries).map((letter) => {
          const locked = isLetterLocked(letter, data.logEntries);
          return (
            <GlowCard key={letter.id} style={styles.entry}>
              <View style={styles.entryHeaderRow}>
                <Ionicons
                  name={locked ? 'lock-closed' : 'lock-open-outline'}
                  size={16}
                  color={locked ? colors.textMuted : colors.glow}
                  style={iconGlow}
                />
                <Text style={[styles.statusLabel, !locked && { color: colors.glow }]}>
                  {locked ? lockStatusLabel(letter, letter.unlockDate, data.logEntries) : 'SEALED ' + formatDate(letter.createdAt)}
                </Text>
                <DeleteButton label="Delete letter" onPress={() => confirmDeleteLetter(letter.id)} />
              </View>
              {!!letter.title && <Text style={styles.entryTitle}>{letter.title}</Text>}
              {locked ? (
                <Text style={styles.entryBody}>
                  {letter.lockMode === 'consistency'
                    ? "You'll be able to read this back once you've logged enough Log Book entries."
                    : `You'll be able to read this back on ${letter.unlockDate}.`}
                </Text>
              ) : (
                <Text style={styles.entryBody}>{letter.body}</Text>
              )}
            </GlowCard>
          );
        })}
      </View>

      <Text style={[typography.label, styles.spacer]}>SEALED VIDEOS</Text>
      <View style={styles.list}>
        {data.futureSelfVideos.length === 0 && (
          <EmptyState
            compact
            icon="videocam-outline"
            title="NO VIDEO MESSAGES"
            body="Record yourself a message and set the date it unlocks. Your future self answers back."
            actionLabel="RECORD ONE"
            onAction={() => router.push('/diary/future-self-video/new')}
          />
        )}
        {sortBySchedule(data.futureSelfVideos, data.logEntries).map((v) => {
          const unlocked = isFutureSelfUnlocked(v, data.logEntries);
          const completed = !!v.replyVideoUri;
          return (
            <GlowCard key={v.id} style={styles.entry}>
              <View style={styles.entryHeaderRow}>
                <Ionicons
                  name={completed ? 'checkmark-circle' : unlocked ? 'lock-open-outline' : 'lock-closed'}
                  size={16}
                  color={completed ? colors.success : unlocked ? colors.glow : colors.textMuted}
                  style={iconGlow}
                />
                <Text
                  style={[
                    styles.statusLabel,
                    completed && { color: colors.success },
                    !completed && unlocked && { color: colors.glow },
                  ]}
                >
                  {completed ? 'COMPLETED' : unlocked ? 'READY TO ANSWER' : lockStatusLabel(v, v.answerDate, data.logEntries)}
                </Text>
                <DeleteButton label="Delete video" onPress={() => confirmDeleteVideo(v.id)} />
              </View>
              {!!v.question && <Text style={styles.entryBody}>{v.question}</Text>}
              <Text style={styles.entryDate}>RECORDED {formatDate(v.createdAt)}</Text>

              {completed ? (
                <GlowButton
                  label="WATCH"
                  icon={<Ionicons name="play" size={14} color="#ffffff" />}
                  onPress={() => router.push({ pathname: '/diary/future-self-video/[id]', params: { id: v.id } })}
                />
              ) : unlocked ? (
                <GlowButton
                  label="RECORD REPLY"
                  variant="outline"
                  icon={<Ionicons name="videocam" size={14} color={colors.glow} style={iconGlow} />}
                  onPress={() =>
                    router.push({ pathname: '/diary/future-self-video/reply/[id]', params: { id: v.id } })
                  }
                />
              ) : null}
            </GlowCard>
          );
        })}
      </View>
    </>
  );
}

export default function FutureSelf() {
  const owned = useAlterXtra();
  const { data } = useAppData();
  const [mode, setMode] = useState<Mode>('letters');

  // Recording happens on its own screen, so coming back with one more video
  // is the cue to show where it went.
  const videoCount = data.futureSelfVideos.length;
  const previousCount = useRef(videoCount);
  useEffect(() => {
    if (videoCount > previousCount.current) setMode('sealed');
    previousCount.current = videoCount;
  }, [videoCount]);

  return (
    <HudScreen>
      <StackHeader title="FUTURE SELF" />
      {owned ? (
        <>
          <ModeToggle mode={mode} onChange={setMode} />
          {mode === 'letters' && <LettersPanel onSealed={() => setMode('sealed')} />}
          {mode === 'video' && <VideoPanel />}
          {mode === 'sealed' && <SealedPanel />}
        </>
      ) : (
        <XtraLockedCard
          title="Future Self"
          body="Seal letters and record video messages to the person you're becoming — locked until the date you choose, or until you've shown up enough times to earn them."
        />
      )}
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow, iconGlow }: AppTheme) =>
  StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: -4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderDim,
    alignItems: 'center',
  },
  toggleButtonActive: {
    borderColor: colors.glowStrong,
    backgroundColor: 'rgba(15, 134, 255, 0.1)',
  },
  toggleLabel: {
    fontFamily: typography.label.fontFamily,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  toggleLabelActive: {
    color: colors.glowStrong,
  },
  spacer: {
    marginTop: 6,
  },
  hint: {
    fontFamily: typography.bodyMuted.fontFamily,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: -6,
  },
  discardButton: {
    borderColor: colors.danger,
  },
  list: {
    gap: 12,
    marginTop: 4,
  },
  empty: {
    fontFamily: typography.bodyMuted.fontFamily,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  entry: {
    gap: 8,
  },
  entryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusLabel: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  deleteButton: {
    marginLeft: 'auto',
  },
  entryDate: {
    fontFamily: typography.label.fontFamily,
    fontSize: 11,
    color: colors.glow,
    letterSpacing: 1,
  },
  entryTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 15,
    color: colors.textPrimary,
  },
  entryBody: {
    fontFamily: typography.body.fontFamily,
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 21,
  },
});
