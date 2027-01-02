import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoalCountdownBar } from '../../src/components/GoalCountdownBar';
import { HomeArt } from '../../src/components/HomeArt';
import { HudScreen } from '../../src/components/HudScreen';
import { IdentityMarkRing } from '../../src/components/IdentityMarkRing';
import { NeonGlyph, NeonIcon } from '../../src/components/NeonIcon';
import { LimitedBeliefsIntro } from '../../src/components/LimitedBeliefsIntro';
import { isGoalComplete } from '../../src/lib/goals';
import { useAppData } from '../../src/store/AppDataContext';
import { useSettings } from '../../src/store/SettingsContext';
import { neonCore, neonHalo } from '../../src/theme/colors';
import { useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

const LIMITED_BELIEFS_INTRO_ENABLED = false;

// Home is meant to fit one screen without scrolling. What doesn't flex is the
// portrait and the card layout, so those are picked from the height available.
const GOAL_BAR_SPACE = 71;
const COMPACT_BELOW = 752;
// Only the smallest phones with a goal bar: no room for the portrait at all.
const TIGHT_BELOW = 634;
const FULL_MARK = 114;
const MIN_MARK = 48;
// Everything on the page except the portrait, in each card layout.
const FIXED_HEIGHT = 686;
const FIXED_HEIGHT_COMPACT = 586;

function GridCard({
  icons,
  title,
  subtitle,
  compact,
  onPress,
}: {
  icons: NeonGlyph[];
  title: string;
  subtitle: string;
  compact: boolean;
  onPress: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  const glyphs = (
    <View style={[styles.gridIcons, compact && styles.gridIconsCompact]}>
      {icons.map((icon) => (
        <NeonIcon key={icon.name} {...icon} size={compact ? 18 : 23} bright />
      ))}
    </View>
  );
  return (
    <Pressable
      style={({ pressed }) => [styles.gridCard, compact && styles.gridCardCompact, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
    >
      {glyphs}
      <Text style={styles.gridTitle}>{title.toUpperCase()}</Text>
      <Text style={styles.gridSubtitle} numberOfLines={2}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

export default function Home() {
  const styles = useThemedStyles(makeStyles);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data } = useAppData();
  const { settings } = useSettings();
  const identity = data.identity;
  const activeGoals = data.goals.filter((goal) => !goal.dismissedAt && !isGoalComplete(goal));
  const primaryGoal = activeGoals.length > 0 ? activeGoals[activeGoals.length - 1] : null;

  const showGoalBar = settings.showGoalBarOnHome && !!primaryGoal;
  const available = height - insets.top - insets.bottom - (showGoalBar ? GOAL_BAR_SPACE : 0);
  const compact = available < COMPACT_BELOW;
  const tight = available < TIGHT_BELOW;
  const mark = Math.max(
    MIN_MARK,
    Math.min(FULL_MARK, available - (compact ? FIXED_HEIGHT_COMPACT : FIXED_HEIGHT))
  );

  return (
    <HudScreen style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLeftTop}>
            <Pressable
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
              onPress={() => router.push('/quick-notes')}
              accessibilityRole="button"
              accessibilityLabel="Quick Notes"
            >
              <HomeArt name="quickNotes" style={styles.quickNotesArt} />
              <Text style={styles.headerLabel}>QUICK NOTES</Text>
            </Pressable>
            <View style={styles.logoWrap}>
              <HomeArt name="logo" style={styles.logo} />
            </View>
          </View>
          <View>
            <Text style={styles.welcome} numberOfLines={1}>
              {identity?.name ? `Good evening, ${identity.name}` : 'Good evening'}
            </Text>
            {!!identity?.archetype && (
              <Text style={styles.archetype} numberOfLines={2}>
                {identity.archetype.toUpperCase()}
              </Text>
            )}
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          onPress={() => router.push('/limited-beliefs')}
          accessibilityRole="button"
          accessibilityLabel="Limited Beliefs Rewiring"
        >
          <HomeArt name="limitedBeliefs" style={styles.beliefsArt} />
          <Text style={styles.headerLabel}>LIMITED{'\n'}BELIEFS</Text>
          <Text style={[styles.headerLabel, styles.rewiring]}>REWIRING</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.headerButton, styles.xtraButton, pressed && styles.pressed]}
          onPress={() => router.push('/alter-xtra')}
          accessibilityRole="button"
          accessibilityLabel="Open Alter-Xtra premium membership"
        >
          <HomeArt name="xtra" style={styles.xtraArt} />
          <Text style={styles.xtraTitle}>XTRA</Text>
          <Text style={styles.xtraSubtitle}>Premium</Text>
        </Pressable>
      </View>

      {showGoalBar && primaryGoal && <GoalCountdownBar goal={primaryGoal} />}

      <View style={styles.hero}>
        {!tight && (
          <View style={[styles.heroMark, { width: mark, height: mark, borderRadius: mark / 2 }]}>
            <IdentityMarkRing size={mark * (identity?.icon === 'mystery' ? 62 / FULL_MARK : 134 / FULL_MARK)} />
          </View>
        )}
        <Text style={styles.heroTitle}>LIFESTYLE{tight ? ' ' : '\n'}REPROGRAMMING</Text>
        <Text style={styles.heroTagline}>Start today’s reset</Text>
        <Pressable
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
          onPress={() => router.push('/habit-reprogramming')}
          accessibilityRole="button"
          accessibilityLabel="Start Lifestyle Reprogramming"
          hitSlop={8}
        >
          <Text style={styles.startLabel}>START</Text>
          <NeonIcon name="arrow-forward" size={16} bright />
        </Pressable>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridRow}>
          <GridCard
            icons={[{ name: 'camera-outline' }]}
            title="Photos"
            subtitle="Identity album"
            compact={compact}
            onPress={() => router.push('/photos')}
          />
          <GridCard
            icons={[{ name: 'book-outline' }]}
            title="Diary"
            subtitle="Journey reflections"
            compact={compact}
            onPress={() => router.push('/diary/journal')}
          />
        </View>
        <View style={styles.gridRow}>
          <GridCard
            icons={[{ name: 'mail-outline' }, { name: 'camera-outline' }]}
            title="Future Self"
            subtitle="Letters & video messages"
            compact={compact}
            onPress={() => router.push('/diary/future-self')}
          />
          <GridCard
            icons={[{ name: 'flag-outline' }]}
            title="Goals"
            subtitle="Objectives & steps"
            compact={compact}
            onPress={() => router.push('/(tabs)/goals')}
          />
        </View>
        <View style={styles.gridRow}>
          <GridCard
            icons={[{ family: 'material', name: 'clipboard-list-outline' }]}
            title="Log Book"
            subtitle="Training log"
            compact={compact}
            onPress={() => router.push('/(tabs)/logbook')}
          />
          <GridCard
            icons={[{ name: 'calendar-outline' }]}
            title="Calendar"
            subtitle="Your activity by day"
            compact={compact}
            onPress={() => router.push('/calendar')}
          />
        </View>
        <View style={styles.gridRow}>
          <GridCard
            icons={[{ name: 'trending-up' }]}
            title="Growth"
            subtitle="See how far you've come"
            compact={compact}
            onPress={() => router.push('/growth')}
          />
          <GridCard
            icons={[{ name: 'settings-outline' }]}
            title="Settings"
            subtitle="Lock, backup"
            compact={compact}
            onPress={() => router.push('/(tabs)/settings')}
          />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.bin, pressed && styles.pressed]}
        onPress={() => router.push('/recently-deleted')}
        accessibilityRole="button"
        accessibilityLabel="Bin, recently deleted"
      >
        <NeonIcon name="trash-outline" size={19} bright />
        <Text style={styles.gridTitle}>BIN</Text>
        <Text style={[styles.gridSubtitle, styles.binSubtitle]} numberOfLines={1}>
          Recently deleted
        </Text>
        <NeonIcon name="chevron-forward" size={15} bright />
      </Pressable>

      {LIMITED_BELIEFS_INTRO_ENABLED && <LimitedBeliefsIntro />}
    </HudScreen>
  );
}

// Native text shadows are cut off square at the text's own box. Padding gives
// the glow room and the matching negative margin keeps the layout unchanged.
const HALO = 10;

const makeStyles = ({ colors, typography }: AppTheme) => {
  const neonText = {
    color: neonCore(colors),
    textShadowColor: neonHalo(colors),
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
    padding: HALO,
    margin: -HALO,
  } as const;
  const heavy = { ...neonText, fontFamily: typography.bodyStrong.fontFamily };
  const light = { ...neonText, fontFamily: typography.body.fontFamily, opacity: 0.88 };
  const tube = {
    borderWidth: 1.5,
    borderColor: colors.glowStrong,
    backgroundColor: colors.background,
  };

  return StyleSheet.create({
    screen: {
      flexGrow: 1,
      gap: 9,
      paddingTop: 8,
      paddingHorizontal: 18,
      paddingBottom: 8,
    },
    pressed: {
      opacity: 0.6,
    },
    header: {
      flexDirection: 'row',
      gap: 10,
      marginHorizontal: -6,
    },
    headerLeft: {
      flex: 1,
      justifyContent: 'space-between',
      gap: 8,
    },
    headerLeftTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      gap: 8,
    },
    headerButton: {
      alignItems: 'center',
    },
    headerLabel: {
      ...heavy,
      fontSize: 10.5,
      lineHeight: 13,
      textAlign: 'center',
    },
    quickNotesArt: {
      height: 50,
    },
    logoWrap: {
      flex: 1,
      alignItems: 'center',
    },
    logo: {
      width: '100%',
      maxWidth: 150,
    },
    beliefsArt: {
      height: 58,
    },
    rewiring: {
      marginTop: 3 - HALO,
    },
    xtraButton: {
      paddingTop: 8,
    },
    xtraArt: {
      height: 46,
    },
    xtraTitle: {
      ...heavy,
      fontSize: 17,
      lineHeight: 19,
    },
    xtraSubtitle: {
      ...light,
      fontSize: 13,
      lineHeight: 16,
    },
    welcome: {
      ...light,
      fontSize: 13,
      lineHeight: 17,
      marginLeft: 6 - HALO,
    },
    archetype: {
      ...heavy,
      fontSize: 17,
      lineHeight: 20,
      marginLeft: 6 - HALO,
    },
    hero: {
      ...tube,
      alignItems: 'center',
      paddingTop: 7,
      paddingBottom: 14,
      borderRadius: 22,
      boxShadow: `0px 0px 14px ${neonHalo(colors)}, inset 0px 0px 18px ${colors.glowDim}`,
    },
    // The portraits are opaque squares with a black margin around their ring.
    // The circle clips that margin so it can't paint over the card's border.
    heroMark: {
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    heroTitle: {
      ...heavy,
      fontSize: 20,
      lineHeight: 22,
      textAlign: 'center',
    },
    heroTagline: {
      ...light,
      fontSize: 14,
      lineHeight: 18,
      marginTop: 7 - HALO,
    },
    start: {
      ...tube,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      minHeight: 34,
      marginTop: 12,
      paddingHorizontal: 14,
      borderRadius: 14,
      boxShadow: `0px 0px 10px ${neonHalo(colors)}, inset 0px 0px 8px ${colors.glowDim}`,
    },
    startLabel: {
      ...heavy,
      fontSize: 17,
      lineHeight: 20,
    },
    // The rows share whatever height is left, up to a sensible card size.
    grid: {
      flexGrow: 1,
      gap: 8,
    },
    gridRow: {
      flexDirection: 'row',
      flexGrow: 1,
      maxHeight: 112,
      gap: 8,
    },
    gridCard: {
      ...tube,
      borderWidth: 1,
      flex: 1,
      justifyContent: 'center',
      minHeight: 74,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 18,
      boxShadow: `0px 0px 7px ${neonHalo(colors)}, inset 0px 0px 12px ${colors.glowDim}`,
    },
    bin: {
      ...tube,
      borderWidth: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      height: 39,
      paddingHorizontal: 12,
      borderRadius: 16,
      boxShadow: `0px 0px 7px ${neonHalo(colors)}, inset 0px 0px 12px ${colors.glowDim}`,
    },
    binSubtitle: {
      flex: 1,
    },
    gridCardCompact: {
      minHeight: 50,
      paddingVertical: 4,
    },
    gridIcons: {
      flexDirection: 'row',
      gap: 5,
      marginBottom: 4,
    },
    // Short screens: icons sit beside the title instead of above it.
    gridIconsCompact: {
      position: 'absolute',
      top: 6,
      right: 10,
      marginBottom: 0,
    },
    gridTitle: {
      ...heavy,
      fontSize: 14,
      lineHeight: 18,
    },
    gridSubtitle: {
      ...light,
      fontSize: 10.8,
      lineHeight: 15,
    },
  });
};
