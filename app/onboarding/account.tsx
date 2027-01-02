import { Ionicons } from '@expo/vector-icons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchetypeIcon } from '../../src/components/ArchetypeIcon';
import { useAppData } from '../../src/store/AppDataContext';
import { AppIconChoice } from '../../src/store/types';
import { NEON } from '../../src/theme/neon';
import { fonts } from '../../src/theme/typography';

type GlowInputProps = TextInputProps & { ref?: React.Ref<TextInput>; invalid?: boolean };

function GlowInput({ invalid, ...props }: GlowInputProps) {
  return (
    <TextInput
      placeholderTextColor={invalid ? NEON.error : NEON.placeholder}
      {...props}
      style={[styles.input, invalid && styles.invalid]}
    />
  );
}

function FieldError({ children }: { children: string }) {
  return (
    <View style={styles.errorRow} accessibilityLiveRegion="assertive" accessibilityRole="alert">
      <Ionicons name="alert-circle" size={20} color={NEON.error} />
      <Text style={styles.errorText}>{children}</Text>
    </View>
  );
}

export default function CreateAccount() {
  const router = useRouter();
  const { icon, archetype, mode } = useLocalSearchParams<{
    icon?: AppIconChoice;
    archetype?: string;
    mode?: string;
  }>();
  const { data, setIdentity, addIdentity, setOnboardingDraft } = useAppData();
  // Resume text already typed before a force-quit, instead of greeting a
  // returning user with blank fields.
  const [fullName, setFullName] = useState(data.onboardingDraft?.name ?? '');
  const [email, setEmail] = useState(data.onboardingDraft?.email ?? '');
  const [consent, setConsent] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const nameRef = useRef<TextInput>(null);
  const nameY = useRef(0);

  // This screen is about one specific identity — without it, go pick one.
  if (!archetype) return <Redirect href={{ pathname: '/onboarding/identity', params: { icon, mode } }} />;

  const label = archetype.toUpperCase();
  const nameMissing = fullName.trim().length === 0;
  const nameError = showMissing && nameMissing;
  const consentError = showMissing && !consent;

  // Persisted as-typed, not just on submit — a force-quit can happen while
  // the user is still on this screen, before they ever tap through.
  function updateFullName(text: string) {
    setFullName(text);
    setOnboardingDraft({ name: text });
  }

  function updateEmail(text: string) {
    setEmail(text);
    setOnboardingDraft({ email: text });
  }

  function stepIn() {
    if (!archetype) return;
    // The design keeps the button lit from the start, so an incomplete form
    // points at what's left instead of the tap doing nothing.
    if (nameMissing || !consent) {
      setShowMissing(true);
      if (nameMissing) {
        scrollRef.current?.scrollTo({ y: nameY.current, animated: true });
        nameRef.current?.focus();
      }
      return;
    }
    const identity = {
      archetype,
      // Fall back to the persisted draft choice, not a hardcoded 'mystery' —
      // if the `icon` route param didn't survive navigation here, baking in
      // 'mystery' would permanently mask the real pick that's already saved.
      icon: icon ?? data.onboardingDraft?.icon ?? 'mystery',
      name: fullName.trim(),
      email: email.trim() || undefined,
    };
    const isProAthlete = archetype === 'Pro Athlete';
    if (mode === 'add') {
      // Adding an additional identity, not finishing first-run onboarding —
      // a brand-new, empty profile.
      if (!addIdentity(identity)) return;
      if (isProAthlete) router.push({ pathname: '/onboarding/pro-athlete-calibration', params: { mode: 'add' } });
      else router.replace('/(tabs)');
    } else {
      setIdentity(identity);
      router.push(isProAthlete ? '/onboarding/pro-athlete-calibration' : '/onboarding/loading');
    }
  }

  function changeIdentity() {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/onboarding/identity', params: { icon, mode } });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          onPress={changeIdentity}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={4}
        >
          <Ionicons name="chevron-back" size={22} color={NEON.edge} style={styles.iconGlow} />
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          CREATE YOUR{'\n'}
          {label} PROFILE
        </Text>

        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          onPress={changeIdentity}
          accessibilityRole="button"
          accessibilityLabel={`Stepping into: ${archetype}`}
          accessibilityHint="Goes back to choose a different identity"
        >
          <View style={styles.cardIcon}>
            <ArchetypeIcon label={archetype} size={30} color={NEON.edge} style={styles.iconGlow} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardLabel}>STEPPING INTO:</Text>
            <Text style={styles.cardValue}>{label}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={NEON.title} style={styles.iconGlow} />
        </Pressable>

        {/* Lowercase m on purpose: LCD draws it as a pointed capital M. Its
            uppercase M is a double arch that made this read as "MANE". */}
        <Text
          style={[styles.label, nameError && styles.labelError]}
          onLayout={(e) => {
            nameY.current = e.nativeEvent.layout.y;
          }}
          accessibilityLabel="Name, required"
        >
          NAmE (REQUIRED)
        </Text>
        <GlowInput
          ref={nameRef}
          invalid={nameError}
          placeholder="Your name"
          value={fullName}
          onChangeText={updateFullName}
          accessibilityLabel="Name, required"
        />
        {nameError && <FieldError>Enter your name to continue</FieldError>}

        <Text style={[styles.label, styles.emailLabel]} accessibilityLabel="Email, optional">
          EmAIL (OPTIONAL)
        </Text>
        <GlowInput
          placeholder="your@email.com"
          value={email}
          onChangeText={updateEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          accessibilityLabel="Email, optional"
        />
        <Text style={styles.note}>
          This profile is stored locally on your device. No account is created, no password is required, and no
          data is transmitted to a server.
        </Text>

        <Pressable
          style={styles.checkboxRow}
          onPress={() => setConsent((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          accessibilityLabel="I understand my data is stored only on this device"
        >
          <View style={[styles.checkbox, consentError && styles.invalid, consent && styles.checkboxChecked]}>
            {consent && <Ionicons name="checkmark" size={16} color="#000000" />}
          </View>
          <Text style={styles.checkboxLabel}>I understand my data is stored only on this device</Text>
        </Pressable>
        {consentError && <FieldError>Tick this box to continue</FieldError>}

        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={stepIn}
          accessibilityRole="button"
          accessibilityLabel={`Step in as ${archetype}`}
        >
          <Text style={styles.buttonLabel}>STEP IN AS {label}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 40,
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
    textShadowColor: NEON.glow,
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.25,
    borderColor: NEON.edge,
    backgroundColor: NEON.fill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 0 12px 1px ${NEON.glow}, inset 0 0 8px rgba(15, 134, 255, 0.45)`,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 23,
    lineHeight: 25,
    letterSpacing: 2,
    color: NEON.title,
    textShadowColor: NEON.glow,
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
    padding: 10,
    marginHorizontal: -10,
    marginTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 78,
    // Sits slightly proud of the fields' edges, as drawn.
    marginHorizontal: -7,
    marginTop: 18,
    paddingVertical: 10,
    paddingLeft: 13,
    paddingRight: 18,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: NEON.edge,
    backgroundColor: NEON.fill,
    boxShadow: `0 0 18px 4px ${NEON.glow}, inset 0 0 14px rgba(15, 134, 255, 0.6)`,
  },
  cardIcon: {
    width: 53,
    height: 53,
    borderRadius: 27,
    borderWidth: 1.25,
    borderColor: NEON.edge,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 0 8px rgba(15, 134, 255, 0.7)`,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardLabel: {
    padding: 10,
    margin: -10,
    fontFamily: fonts.titleMedium,
    fontSize: 14,
    letterSpacing: 1,
    color: NEON.label,
    textShadowColor: NEON.glow,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
  cardValue: {
    padding: 10,
    margin: -10,
    fontFamily: fonts.title,
    fontSize: 23,
    letterSpacing: 1.5,
    color: NEON.title,
    textShadowColor: NEON.glow,
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
  label: {
    fontFamily: fonts.titleMedium,
    fontSize: 16,
    letterSpacing: 1.5,
    color: NEON.label,
    textShadowColor: NEON.glow,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
    padding: 10,
    marginHorizontal: -10,
    marginTop: 4,
    marginBottom: 5,
  },
  emailLabel: {
    marginTop: 11,
  },
  input: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1.25,
    borderColor: '#4aa8ff',
    paddingHorizontal: 21,
    paddingVertical: 0,
    fontFamily: fonts.body,
    fontSize: 16,
    color: NEON.title,
    backgroundColor: NEON.fill,
    boxShadow: '0 0 9px rgba(15, 134, 255, 0.75), inset 0 0 10px rgba(15, 134, 255, 0.3)',
  },
  note: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 17,
    color: NEON.note,
    marginTop: 15,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 12,
    marginRight: -7,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: NEON.edge,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 8px rgba(15, 134, 255, 0.8)',
  },
  checkboxChecked: {
    backgroundColor: NEON.edge,
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#ffffff',
  },
  button: {
    minHeight: 46,
    marginTop: 17,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 23,
    borderWidth: 1.25,
    borderColor: NEON.edge,
    backgroundColor: NEON.button,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 22px 3px rgba(0, 110, 230, 0.9), inset 0 0 12px rgba(80, 200, 255, 0.55)',
  },
  buttonLabel: {
    fontFamily: fonts.titleMedium,
    fontSize: 16,
    letterSpacing: 1.5,
    textAlign: 'center',
    color: NEON.title,
    textShadowColor: '#9fe4ff',
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 0 },
  },
  labelError: {
    color: NEON.error,
    textShadowColor: NEON.errorGlow,
  },
  invalid: {
    borderWidth: 2,
    borderColor: NEON.error,
    boxShadow: `0 0 14px 2px ${NEON.errorGlow}`,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 10,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 21,
    color: NEON.error,
  },
});
