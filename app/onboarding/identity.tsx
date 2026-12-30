import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GlowButton } from '../../src/components/GlowButton';
import { HudScreen } from '../../src/components/HudScreen';
import { HudTextInput } from '../../src/components/HudTextInput';
import { archetypes } from '../../src/data/archetypes';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

export default function ChooseIdentity() {
  const { colors, typography, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { icon, name, email, mode } = useLocalSearchParams<{
    icon: AppIconChoice;
    name?: string;
    email?: string;
    mode?: string;
  }>();
  const { data, setIdentity, addIdentity, setOnboardingDraft } = useAppData();
  const [query, setQuery] = useState('');
  // Resume a custom archetype already typed before a force-quit.
  const [customName, setCustomName] = useState(data.onboardingDraft?.customArchetype ?? '');

  function updateCustomName(text: string) {
    setCustomName(text);
    setOnboardingDraft({ customArchetype: text });
  }

  const filtered = useMemo(
    () => archetypes.filter((a) => a.label.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  function embody(label: string) {
    const identity = {
      archetype: label,
      icon: icon ?? data.onboardingDraft?.icon ?? data.identity?.icon ?? 'mystery',
      name: name || data.onboardingDraft?.name || data.identity?.name || 'there',
      email: email || data.onboardingDraft?.email || data.identity?.email,
    };
    if (mode === 'add') {
      // Adding an additional identity, not editing the active one or
      // finishing first-run onboarding — a brand-new, empty profile.
      const createdIdentityId = addIdentity(identity);
      if (!createdIdentityId) return;
      if (label === 'Pro Athlete') {
        router.push({ pathname: '/onboarding/pro-athlete-calibration', params: { mode: 'add' } });
      } else {
        router.replace('/(tabs)');
      }
    } else {
      setIdentity(identity);
      router.push(label === 'Pro Athlete' ? '/onboarding/pro-athlete-calibration' : '/onboarding/loading');
    }
  }

  return (
    <HudScreen>
      <Text style={[typography.screenTitle, styles.title]}>WHO ARE YOU STEPPING INTO?</Text>

      <HudTextInput
        placeholder="Search archetypes..."
        value={query}
        onChangeText={setQuery}
        accessibilityLabel="Search archetypes"
      />

      <View style={styles.grid}>
        {filtered.map((a) => (
          <Pressable
            key={a.id}
            style={styles.archetypeCard}
            onPress={() => embody(a.label)}
            accessibilityRole="button"
            accessibilityLabel={`Choose ${a.label} identity`}
          >
            <View style={styles.archetypeIcon}>
              <Ionicons name={a.icon} size={18} color={colors.glow} style={iconGlow} />
            </View>
            <Text style={styles.archetypeLabel}>{a.label.toUpperCase()}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.glow} style={iconGlow} />
          </Pressable>
        ))}
      </View>

      <Text style={[typography.label, styles.sectionLabel]}>CREATE YOUR OWN IDENTITY</Text>
      <HudTextInput
        placeholder="e.g. Elite Founder"
        value={customName}
        onChangeText={updateCustomName}
        accessibilityLabel="Create your own identity"
      />

      <GlowButton
        label="EMBODY THIS PERSONA"
        icon={<Ionicons name="arrow-forward" size={16} color="#ffffff" />}
        disabled={customName.trim().length === 0}
        onPress={() => embody(customName.trim())}
      />
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow, iconGlow }: AppTheme) =>
  StyleSheet.create({
  title: {
    marginTop: 16,
  },
  grid: {
    gap: 12,
  },
  archetypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.borderDim,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: colors.panelSolid,
  },
  archetypeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  archetypeLabel: {
    flex: 1,
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 14,
    color: colors.textPrimary,
    letterSpacing: 1,
    ...glowShadow,
  },
  sectionLabel: {
    marginTop: 8,
  },
});
