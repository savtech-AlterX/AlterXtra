import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlowButton } from './GlowButton';
import { HudScreen } from './HudScreen';
import { HudTextInput } from './HudTextInput';
import { StackHeader } from './StackHeader';
import { useAppData } from '../store/AppDataContext';
import { useWinFlash } from '../store/WinFlashContext';
import { useAppTheme } from '../theme/useAppTheme';

export function LogEntryForm({ aligned }: { aligned: boolean }) {
  const { typography } = useAppTheme();
  const router = useRouter();
  const { addLogEntry } = useAppData();
  const winFlash = useWinFlash();
  const [proof, setProof] = useState('');
  const [correction, setCorrection] = useState('');

  function save() {
    if (!proof.trim()) return;
    addLogEntry(aligned, proof.trim(), aligned ? '' : correction.trim());
    if (aligned) winFlash();
    // Past the choice screen, straight back to the Log Book.
    router.dismissTo('/(tabs)/logbook');
  }

  return (
    <HudScreen>
      <StackHeader title={aligned ? 'ALIGNED' : 'MISALIGNED'} />

      <Text style={typography.label}>PROOF</Text>
      <HudTextInput
        placeholder={aligned ? 'e.g. Woke up early' : 'e.g. Skipped training'}
        value={proof}
        onChangeText={setProof}
        multiline
        accessibilityLabel="Proof"
      />

      {!aligned && (
        <>
          <Text style={[typography.label, styles.spacer]}>CORRECTION</Text>
          <HudTextInput
            placeholder="Where did you drift, and what will you change next time?"
            value={correction}
            onChangeText={setCorrection}
            multiline
            accessibilityLabel="Correction"
          />
        </>
      )}

      <GlowButton label="SAVE LOG" onPress={save} disabled={!proof.trim()} style={styles.spacer} />
    </HudScreen>
  );
}

const styles = StyleSheet.create({ spacer: { marginTop: 6 } });
