import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlowCard } from '../../src/components/GlowCard';
import { GoalCountdownBar } from '../../src/components/GoalCountdownBar';
import { HudScreen } from '../../src/components/HudScreen';
import { IdentityMarkRing } from '../../src/components/IdentityMarkRing';
import { NeonIcon } from '../../src/components/NeonIcon';
import { LimitedBeliefsIntro } from '../../src/components/LimitedBeliefsIntro';

const LIMITED_BELIEFS_INTRO_ENABLED = false;
import { useAppData } from '../../src/store/AppDataContext';
import { useSettings } from '../../src/store/SettingsContext';
import { wordmarkSource } from '../../src/lib/avatar';
import { isGoalComplete } from '../../src/lib/goals';
import { DEFAULT_THEME } from '../../src/theme/colors';
import { useThemeControls } from '../../src/theme/ThemeContext';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

function IconBox({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable style={styles.iconBox} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <NeonIcon name={icon} size={17} />
      <Text style={styles.iconBoxLabel}>{label}</Text>
    </Pressable>
  );
}

function GridCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <GlowCard containerStyle={styles.gridCardContainer} style={styles.gridCard} onPress={onPress}>
      <NeonIcon name={icon} size={20} />
      <Text style={styles.gridTitle}>{title}</Text>
      <Text style={styles.gridSubtitle} numberOfLines={2}>
        {subtitle}
      </Text>
    </GlowCard>
  );
}

export default function Home() {
  const { colors, typography } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { data } = useAppData();
  const { settings } = useSettings();
  const { theme } = useThemeControls();
  const identity = data.identity;
  const activeGoals = data.goals.filter((goal) => !goal.dismissedAt && !isGoalComplete(goal));
  const primaryGoal = activeGoals.length > 0 ? activeGoals[activeGoals.length - 1] : null;

  return (
    <HudScreen style={styles.screen}>
      <View style={styles.topRow}>
        <IconBox icon="create-outline" label="QUICK NOTES" onPress={() => router.push('/quick-notes')} />
        <View style={styles.wordmarkBlock}>
          <Image
            source={wordmarkSource()}
            // The logo art is already the default theme's electric blue; tinting
            // it would flatten the white-hot X, so only other themes recolor it.
            style={[styles.wordmarkImage, theme !== DEFAULT_THEME && { tintColor: colors.glow }]}
            resizeMode="contain"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
          <Text style={styles.wordmarkSubtitle}>IDENTITY TRANSFORMATION</Text>
        </View>
        <View style={styles.rightIcons}>
          <View style={styles.messageIndicator} accessibilityRole="text" accessibilityLabel="Messages, 2">
            <NeonIcon name="chatbubble-ellipses-outline" size={16} />
            <Text style={styles.messageCount}>(2)</Text>
          </View>
          <Pressable
            style={styles.iconBoxSmall}
            onPress={() => router.push('/limited-beliefs')}
            accessibilityRole="button"
            accessibilityLabel="Limited Beliefs"
          >
            <NeonIcon name="bulb-outline" size={16} />
            <Text style={styles.iconBoxLabel}>LB</Text>
          </Pressable>
          <View style={styles.xtraWrap}>
            <Pressable
              style={styles.iconBoxSmall}
              onPress={() => router.push('/alter-xtra')}
              accessibilityRole="button"
              accessibilityLabel="Open Alter-Xtra premium membership"
            >
              <NeonIcon family="material" name="crown-outline" size={16} />
              <Text style={styles.iconBoxLabel}>XTRA</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View>
        <Text style={styles.welcome}>
          {identity?.name ? `Good evening, ${identity.name}` : 'Good evening'}
        </Text>
        {!!identity?.archetype && (
          <Text style={[typography.cardTitle, styles.archetype]}>
            {identity.archetype.toUpperCase()}
          </Text>
        )}
      </View>


      {settings.showGoalBarOnHome && primaryGoal && <GoalCountdownBar goal={primaryGoal} />}

      <GlowCard strong style={styles.hero}>
        <LinearGradient
          colors={['transparent', colors.glowStrong, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.heroAccentLine}
        />
        <IdentityMarkRing size={60} style={styles.heroIcon} />
        <Text style={[typography.cardTitle, styles.heroTitle]}>LIFESTYLE{'\n'}REPROGRAMMING</Text>
        <Text style={styles.heroTagline}>build your reality</Text>
        <Pressable
          style={styles.heroArrow}
          onPress={() => router.push('/habit-reprogramming')}
          accessibilityRole="button"
          accessibilityLabel="Open Habit Reprogramming"
        >
          <NeonIcon name="arrow-forward" size={16} />
        </Pressable>
      </GlowCard>

      <View style={styles.grid}>
        <GridCard
          icon="camera"
          title="Photos"
          subtitle="Identity album"
          onPress={() => router.push('/photos')}
        />
        <GridCard
          icon="book"
          title="Diary"
          subtitle="Journey reflections"
          onPress={() => router.push('/diary/journal')}
        />
        <GridCard
          icon="videocam"
          title="Future Self"
          subtitle="Letters & video messages"
          onPress={() => router.push('/diary/future-self')}
        />
        <GridCard
          icon="flag"
          title="Goals"
          subtitle="Objectives & steps"
          onPress={() => router.push('/(tabs)/goals')}
        />
        <GridCard
          icon="clipboard"
          title="Log Book"
          subtitle="Training log"
          onPress={() => router.push('/(tabs)/logbook')}
        />
        <GridCard
          icon="calendar"
          title="Calendar"
          subtitle="Your activity by day"
          onPress={() => router.push('/calendar')}
        />
        <GridCard
          icon="trending-up"
          title="Growth"
          subtitle="See how far you've come"
          onPress={() => router.push('/growth')}
        />
        <GridCard
          icon="settings-sharp"
          title="Settings"
          subtitle="Lock, backup"
          onPress={() => router.push('/(tabs)/settings')}
        />
      </View>

      {LIMITED_BELIEFS_INTRO_ENABLED && <LimitedBeliefsIntro />}
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow, iconGlow }: AppTheme) =>
  StyleSheet.create({
  screen: {
    gap: 8,
    paddingTop: 12,
    paddingBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  iconBox: {
    width: 50,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  rightIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  messageIndicator: {
    height: 44,
    minWidth: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  messageCount: {
    fontFamily: typography.label.fontFamily,
    fontSize: 9,
    color: colors.glow,
  },
  iconBoxSmall: {
    width: 40,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconBoxLabel: {
    fontFamily: typography.label.fontFamily,
    fontSize: 7,
    color: colors.glow,
    textAlign: 'center',
  },
  xtraWrap: {
    alignItems: 'center',
    gap: 2,
  },
  wordmarkBlock: {
    alignItems: 'center',
    gap: 2,
  },
  // Taller than it reads: the art's code rain fades out above and below the
  // letters, and the negative margin keeps that from pushing the row apart.
  wordmarkImage: {
    width: 134,
    height: 50,
    marginVertical: -8,
  },
  wordmarkSubtitle: {
    fontFamily: typography.label.fontFamily,
    fontSize: 8,
    color: colors.glowStrong,
    letterSpacing: 2,
  },
  welcome: {
    fontFamily: typography.body.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: colors.glow,
  },
  archetype: {
    fontSize: 15,
    marginTop: 1,
  },
  hero: {
    alignItems: 'center',
    padding: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  heroAccentLine: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
  },
  heroIcon: {
    marginBottom: 6,
  },
  heroTitle: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 18,
  },
  heroTagline: {
    fontFamily: typography.body.fontFamily,
    fontStyle: 'italic',
    fontSize: 12,
    color: colors.glow,
    marginTop: 2,
    marginBottom: 5,
  },
  heroArrow: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gridCardContainer: {
    width: '47%',
  },
  gridCard: {
    gap: 2,
    padding: 8,
  },
  gridTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 12,
    color: colors.textPrimary,
    marginTop: 1,
    ...glowShadow,
  },
  gridSubtitle: {
    fontFamily: typography.bodyMuted.fontFamily,
    fontSize: 10,
    lineHeight: 12,
    height: 24,
    color: colors.textSecondary,
  },
});
