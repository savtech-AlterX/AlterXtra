import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchetypeIcon } from '../../src/components/ArchetypeIcon';
import { archetypes } from '../../src/data/archetypes';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';
import { NEON } from '../../src/theme/neon';
import { fonts } from '../../src/theme/typography';

const LOGO = require('../../assets/alterx-rain-logo.jpg');
const LOGO_RATIO = 1040 / 630;

function matching(text: string) {
  const needle = text.trim().toLowerCase();
  return archetypes.filter((a) => a.label.toLowerCase().includes(needle));
}

function IdentityRow({
  label,
  title = label,
  tagline,
  selected,
  onPress,
}: {
  label: string;
  title?: string;
  tagline: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, selected && styles.rowSelected, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title === label ? `Choose ${label} identity` : title}
      accessibilityState={{ selected }}
    >
      {selected && (
        <LinearGradient colors={['#0a6cf0', '#0342a8']} style={[StyleSheet.absoluteFill, styles.rowFill]} />
      )}
      <View style={styles.rowIcon}>
        <ArchetypeIcon label={label} outline size={24} color={NEON.label} style={styles.iconGlow} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, selected && styles.rowLabelSelected]}>{title.toUpperCase()}</Text>
        {selected && <Text style={styles.rowTagline}>{tagline}</Text>}
      </View>
      {selected ? (
        <View style={styles.check}>
          <Ionicons name="checkmark" size={16} color="#ffffff" />
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={20} color={NEON.title} style={styles.iconGlow} />
      )}
    </Pressable>
  );
}

export default function ChooseIdentity() {
  const router = useRouter();
  const { icon, mode } = useLocalSearchParams<{ icon?: AppIconChoice; mode?: string }>();
  const { data, setIdentity, setOnboardingDraft } = useAppData();
  // Resume a custom identity already typed before a force-quit.
  const draft = data.onboardingDraft?.customArchetype ?? '';
  const [query, setQuery] = useState(draft);
  const [selected, setSelected] = useState<string | null>(draft.trim() || null);

  const typed = query.trim();
  const filtered = matching(query);
  const exact = archetypes.find((a) => a.label.toLowerCase() === typed.toLowerCase());
  const canCreate = typed.length > 0 && !exact;

  function updateQuery(text: string) {
    setQuery(text);
    // One box does both jobs, so only text that finds nothing ready-made is
    // kept as a custom identity — a half-typed search isn't one.
    setOnboardingDraft({ customArchetype: matching(text).length === 0 ? text : '' });
  }

  function choose(label: string, custom = false) {
    Keyboard.dismiss();
    setSelected(label);
    setOnboardingDraft({ customArchetype: custom ? label : '' });
  }

  function submitQuery() {
    if (exact) choose(exact.label);
    else if (canCreate) choose(typed, true);
  }

  function stepInto(label: string) {
    if (mode === 'add' || !data.identity) {
      // First run, or adding another identity: the profile step comes next and
      // creates it there, so nothing is saved until that's filled in.
      router.push({
        pathname: '/onboarding/account',
        params: { icon: icon ?? data.onboardingDraft?.icon ?? 'mystery', archetype: label, mode },
      });
      return;
    }
    // "Change identity" from Settings — the profile already exists, so swap
    // the archetype in place without asking for name and email again.
    setIdentity({ ...data.identity, archetype: label });
    router.push(label === 'Pro Athlete' ? '/onboarding/pro-athlete-calibration' : '/onboarding/loading');
  }

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace(data.identity ? '/(tabs)' : '/onboarding/icon');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Image source={LOGO} style={styles.logoImage} resizeMode="contain" accessible accessibilityLabel="Alter X" />
            </View>
            <Pressable
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={6}
            >
              <Ionicons name="close" size={24} color={NEON.title} />
            </Pressable>
          </View>

          <Text style={styles.title} accessibilityRole="header">
            WHO ARE YOU{'\n'}STEPPING INTO?
          </Text>
          <Text style={styles.subtitle}>Choose an identity to embody.</Text>

          <View style={styles.search}>
            <Ionicons name="search" size={22} color={NEON.title} style={styles.iconGlow} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search or create an identity"
              placeholderTextColor={NEON.label}
              value={query}
              onChangeText={updateQuery}
              onSubmitEditing={submitQuery}
              returnKeyType="done"
              autoCorrect={false}
              accessibilityLabel="Search or create an identity"
            />
          </View>

          <View style={styles.list}>
            {canCreate && (
              <IdentityRow
                label={typed}
                title={selected === typed ? typed : `Create “${typed}”`}
                tagline="Your own identity."
                selected={selected === typed}
                onPress={() => choose(typed, true)}
              />
            )}
            {filtered.map((a) => (
              <IdentityRow
                key={a.id}
                label={a.label}
                tagline={a.tagline}
                selected={selected === a.label}
                onPress={() => choose(a.label)}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.button, !selected && styles.buttonOff, pressed && styles.pressed]}
            onPress={() => selected && stepInto(selected)}
            disabled={!selected}
            accessibilityRole="button"
            accessibilityLabel={selected ? `Step into ${selected}` : 'Choose an identity'}
            accessibilityState={{ disabled: !selected }}
          >
            {selected && (
              <LinearGradient
                colors={['#0a7bff', '#0344b8']}
                style={[StyleSheet.absoluteFill, styles.buttonFill]}
              />
            )}
            <Text style={styles.buttonLabel} numberOfLines={2}>
              {selected ? `STEP INTO ${selected.toUpperCase()}` : 'CHOOSE AN IDENTITY'}
            </Text>
            {selected && <Ionicons name="arrow-forward" size={24} color={NEON.title} />}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const halo = (radius: number) =>
  ({
    textShadowColor: NEON.glow,
    textShadowRadius: radius,
    textShadowOffset: { width: 0, height: 0 },
  }) as const;

// All of this screen's writing is the calculator face (LCD), by request —
// including the lines that would normally be body copy.
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  body: {
    flex: 1,
  },
  // Only as tall as its content, so a short list of search results pulls the
  // button up beneath it; a long list still scrolls above a pinned button.
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  // Padding gives the halo room: native text shadows are clipped at the
  // text's own bounds.
  iconGlow: {
    padding: 8,
    margin: -8,
    ...halo(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // The artwork's edges are faint rain on pure black, so it can bleed into
  // the margin; that lines the "A" up with the text below.
  logo: {
    flex: 1,
    maxWidth: 320,
    aspectRatio: LOGO_RATIO,
    marginLeft: -16,
    marginTop: -14,
    marginBottom: -18,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  close: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginLeft: 12,
    borderWidth: 1.5,
    borderColor: NEON.edge,
    backgroundColor: NEON.fill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 0 12px 1px ${NEON.glow}, inset 0 0 8px rgba(15, 134, 255, 0.45)`,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 25,
    lineHeight: 33,
    letterSpacing: 2,
    color: NEON.label,
    padding: 10,
    margin: -10,
    ...halo(12),
  },
  subtitle: {
    fontFamily: fonts.titleMedium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.5,
    color: NEON.edge,
    marginTop: 8,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.25,
    borderColor: NEON.edge,
    backgroundColor: NEON.fill,
    boxShadow: '0 0 10px rgba(15, 134, 255, 0.8), inset 0 0 10px rgba(15, 134, 255, 0.35)',
  },
  searchInput: {
    flex: 1,
    // Lets the field shrink on web, where inputs have a built-in width.
    minWidth: 0,
    alignSelf: 'stretch',
    paddingVertical: 0,
    fontFamily: fonts.titleMedium,
    fontSize: 14,
    color: NEON.title,
    // The box around it is the frame; without this, browsers draw a second one.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  list: {
    marginTop: 24,
    gap: 9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 58,
    paddingVertical: 7,
    paddingLeft: 12,
    paddingRight: 18,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#2b7fe6',
    backgroundColor: NEON.fill,
    boxShadow: '0 0 6px rgba(15, 134, 255, 0.55), inset 0 0 8px rgba(15, 134, 255, 0.25)',
  },
  rowSelected: {
    borderColor: NEON.edge,
    boxShadow: `0 0 16px 2px ${NEON.glow}`,
  },
  rowFill: {
    borderRadius: 12,
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: NEON.edge,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 8px rgba(15, 134, 255, 0.7)',
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowLabel: {
    fontFamily: fonts.titleMedium,
    fontSize: 15,
    letterSpacing: 1,
    color: NEON.label,
    padding: 8,
    margin: -8,
    ...halo(8),
  },
  rowLabelSelected: {
    color: NEON.title,
  },
  rowTagline: {
    fontFamily: fonts.titleMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: NEON.title,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#37a6ff',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 0 10px ${NEON.edge}`,
  },
  footer: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 58,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 29,
    borderWidth: 1.5,
    borderColor: NEON.edge,
    backgroundColor: NEON.fill,
    boxShadow: '0 0 20px 2px rgba(0, 110, 230, 0.9)',
  },
  buttonOff: {
    opacity: 0.55,
    boxShadow: 'none',
  },
  buttonFill: {
    borderRadius: 28,
  },
  buttonLabel: {
    flex: 1,
    fontFamily: fonts.title,
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: 1.5,
    textAlign: 'center',
    color: NEON.title,
    ...halo(6),
  },
});
