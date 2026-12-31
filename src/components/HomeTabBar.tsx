import { Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { neonCore, neonHalo } from '../theme/colors';
import { useThemedStyles } from '../theme/useAppTheme';
import type { AppTheme } from '../theme/useAppTheme';
import { NeonGlyph, NeonIcon } from './NeonIcon';

const LINKS: { label: string; icon: NeonGlyph; href?: Href }[] = [
  { label: 'HOME', icon: { name: 'home-outline' } },
  { label: 'IDENTITY', icon: { name: 'person-outline' }, href: '/identities' },
  { label: 'WRITE', icon: { name: 'create-outline' }, href: { pathname: '/diary/journal', params: { compose: '1' } } },
  { label: 'PROFILE', icon: { family: 'material', name: 'account-circle-outline' }, href: '/(tabs)/settings' },
];

/**
 * The bar along the bottom of Home. It only appears there: every other screen
 * still closes back to Home, so HOME is always the lit one.
 */
export function HomeTabBar() {
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 6) }]}>
      {LINKS.map(({ label, icon, href }) => (
        <Pressable
          key={label}
          style={({ pressed }) => [styles.item, !href && styles.itemActive, pressed && !!href && styles.pressed]}
          onPress={() => href && router.push(href)}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: !href }}
        >
          <NeonIcon {...icon} size={21} bright />
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = ({ colors, typography }: AppTheme) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      gap: 6,
      paddingTop: 5,
      paddingHorizontal: 8,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.glowStrong,
      boxShadow: `0px 0px 10px ${neonHalo(colors)}`,
    },
    item: {
      flex: 1,
      minHeight: 46,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      borderRadius: 16,
    },
    itemActive: {
      backgroundColor: colors.glowDim,
      boxShadow: `0px 0px 8px ${colors.glowDim}, inset 0px 0px 12px ${neonHalo(colors)}`,
    },
    pressed: {
      opacity: 0.6,
    },
    label: {
      fontFamily: typography.bodyStrong.fontFamily,
      fontSize: 10.5,
      color: neonCore(colors),
    },
  });
