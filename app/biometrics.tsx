import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CloseToHome } from '../src/components/CloseToHome';
import { GlowButton } from '../src/components/GlowButton';
import { GlowCard } from '../src/components/GlowCard';
import { HudScreen } from '../src/components/HudScreen';
import { HudTextInput } from '../src/components/HudTextInput';
import { NeonIcon } from '../src/components/NeonIcon';
import { dayKey, SESSION_TARGET, weekScores } from '../src/lib/biometrics';
import { useAppData } from '../src/store/AppDataContext';
import { useAppTheme, useThemedStyles } from '../src/theme/useAppTheme';
import type { AppTheme } from '../src/theme/useAppTheme';

const RING = 150;

// Built from two clipped, rotating half circles, so it needs no SVG library.
function ScoreRing({ value, children }: { value: number; children: React.ReactNode }) {
  const styles = useThemedStyles(makeStyles);
  const degrees = (value / 100) * 360;
  const half = (side: 'right' | 'left') => {
    const turn = Math.max(0, Math.min(180, side === 'right' ? degrees : degrees - 180));
    const offset = side === 'right' ? -RING / 2 : 0;
    return (
      <View style={[styles.halfClip, { left: side === 'right' ? RING / 2 : 0 }]}>
        <View style={{ position: 'absolute', left: offset, width: RING, height: RING, transform: [{ rotate: `${turn}deg` }] }}>
          <View style={[styles.halfClip, { left: side === 'right' ? 0 : RING / 2 }]}>
            <View style={[styles.ringArc, { left: side === 'right' ? 0 : -RING / 2 }]} />
          </View>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.ring}>
      <View style={styles.ringTrack} />
      {half('right')}
      {half('left')}
      {children}
    </View>
  );
}

function MetricRow({ icon, label, detail, score }: {
  icon: React.ComponentProps<typeof NeonIcon>['name'];
  label: string;
  detail?: string;
  score: number | null;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}, ${score === null ? 'not logged' : `${score} percent`}`}>
      <NeonIcon name={icon as never} size={20} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowDetail}>{detail}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${score ?? 0}%` }]} />
      </View>
      <Text style={styles.rowScore}>{score === null ? '–' : `${score}%`}</Text>
    </View>
  );
}

export default function Biometrics() {
  const { typography } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const { data, saveBiometrics } = useAppData();
  const [sleep, setSleep] = useState('');
  const [steps, setSteps] = useState('');
  const [recovery, setRecovery] = useState('');
  const [energy, setEnergy] = useState('');

  const now = new Date();
  const week = weekScores(data, now);
  const before = weekScores(data, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));
  const change = week.overall !== null && before.overall !== null ? week.overall - before.overall : null;

  // Blank or out-of-range boxes are left out, so they never overwrite a day.
  const read = (text: string, min: number, max: number) => {
    const n = Number(text.replace(',', '.'));
    return text.trim() !== '' && n >= min && n <= max ? n : undefined;
  };
  const hours = read(sleep, 0, 24);
  const entry = {
    ...(hours !== undefined && { sleepMinutes: Math.round(hours * 60) }),
    ...(read(steps, 0, 200000) !== undefined && { steps: Math.round(read(steps, 0, 200000)!) }),
    ...(read(recovery, 1, 10) !== undefined && { recovery: read(recovery, 1, 10) }),
    ...(read(energy, 1, 10) !== undefined && { energy: read(energy, 1, 10) }),
  };

  function handleSave() {
    saveBiometrics({ date: dayKey(new Date()), ...entry });
    setSleep('');
    setSteps('');
    setRecovery('');
    setEnergy('');
  }

  const sleepText =
    week.sleepMinutes === null
      ? undefined
      : `${Math.floor(Math.round(week.sleepMinutes) / 60)} h ${Math.round(week.sleepMinutes) % 60} m`;

  return (
    <HudScreen>
      <View style={styles.titleRow}>
        <CloseToHome />
        <Text style={[typography.screenTitle, styles.title]}>IDENTITY BIOMETRICS</Text>
      </View>
      <Text style={styles.intro}>Your health, performance and energy, all linked to your identity growth.</Text>

      <View style={styles.summary}>
        <ScoreRing value={week.overall ?? 0}>
          <NeonIcon name="pulse-outline" size={24} />
          <Text style={styles.ringLabel}>IDENTITY{'\n'}HEALTH</Text>
          <Text style={styles.ringValue}>{week.overall === null ? '–' : `${week.overall}%`}</Text>
        </ScoreRing>
        <View style={styles.growth}>
          <Text style={styles.change}>{change === null ? '–' : `${change > 0 ? '+' : ''}${change}%`}</Text>
          <Text style={styles.small}>vs. previous 7 days</Text>
          <Text style={styles.growthTitle}>Identity Growth</Text>
          <Text style={styles.small}>(health + habits + training)</Text>
        </View>
      </View>

      <View>
        <MetricRow icon="bed-outline" label="Sleep" detail={sleepText} score={week.scores.sleep} />
        <MetricRow icon="heart-outline" label="Recovery" score={week.scores.recovery} />
        <MetricRow
          icon="walk-outline"
          label="Activity"
          detail={week.steps === null ? undefined : `${Math.round(week.steps).toLocaleString()} steps`}
          score={week.scores.activity}
        />
        <MetricRow
          icon="barbell-outline"
          label="Training"
          detail={`${week.sessions} / ${SESSION_TARGET} sessions`}
          score={week.scores.training}
        />
        <MetricRow icon="flash-outline" label="Energy" score={week.scores.energy} />
      </View>

      <GlowCard style={styles.form}>
        <Text style={styles.growthTitle}>Log today</Text>
        <HudTextInput placeholder="Sleep (hours)" accessibilityLabel="Sleep in hours" value={sleep} onChangeText={setSleep} keyboardType="decimal-pad" />
        <HudTextInput placeholder="Steps" accessibilityLabel="Steps" value={steps} onChangeText={setSteps} keyboardType="number-pad" />
        <HudTextInput placeholder="Recovery (1-10)" accessibilityLabel="Recovery from 1 to 10" value={recovery} onChangeText={setRecovery} keyboardType="number-pad" />
        <HudTextInput placeholder="Energy (1-10)" accessibilityLabel="Energy from 1 to 10" value={energy} onChangeText={setEnergy} keyboardType="number-pad" />
        <GlowButton label="SAVE" onPress={handleSave} disabled={Object.keys(entry).length === 0} />
        <Text style={styles.small}>Training counts your Log Book entries.</Text>
      </GlowCard>
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow }: AppTheme) =>
  StyleSheet.create({
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { flex: 1, fontSize: 20 },
    intro: { fontFamily: typography.body.fontFamily, fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 20 },
    ring: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
    ringTrack: { position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, borderWidth: 6, borderColor: colors.border },
    halfClip: { position: 'absolute', top: 0, width: RING / 2, height: RING, overflow: 'hidden' },
    ringArc: { position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, borderWidth: 6, borderColor: colors.glow },
    ringLabel: { fontFamily: typography.label.fontFamily, fontSize: 10, color: colors.textPrimary, textAlign: 'center', marginTop: 4 },
    ringValue: { fontFamily: typography.screenTitle.fontFamily, fontSize: 30, color: colors.textPrimary, ...glowShadow },
    growth: { flex: 1, gap: 2 },
    change: { fontFamily: typography.screenTitle.fontFamily, fontSize: 28, color: colors.textPrimary, ...glowShadow },
    growthTitle: { fontFamily: typography.cardTitle.fontFamily, fontSize: 14, color: colors.textPrimary, marginTop: 8 },
    small: { fontFamily: typography.bodyMuted.fontFamily, fontSize: 11, color: colors.textSecondary },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
    rowLabel: { width: 68, fontFamily: typography.body.fontFamily, fontSize: 13, color: colors.textPrimary },
    rowDetail: { width: 82, fontFamily: typography.bodyMuted.fontFamily, fontSize: 11, color: colors.textSecondary },
    track: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
    fill: { height: 5, borderRadius: 3, backgroundColor: colors.glow, shadowColor: colors.glow, shadowOpacity: 0.9, shadowRadius: 5, shadowOffset: { width: 0, height: 0 } },
    rowScore: { width: 38, textAlign: 'right', fontFamily: typography.body.fontFamily, fontSize: 12, color: colors.textPrimary },
    form: { gap: 10, padding: 14 },
  });
