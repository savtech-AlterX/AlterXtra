import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../src/components/EmptyState';
import { GlowButton } from '../src/components/GlowButton';
import { GlowCard } from '../src/components/GlowCard';
import { HudScreen } from '../src/components/HudScreen';
import { StackHeader } from '../src/components/StackHeader';
import { confirmDestructive } from '../src/lib/confirm';
import { habitLimitReached } from '../src/lib/entitlements';
import { daysLeft, DELETED_SECTIONS, describeDeleted, RETENTION_DAYS } from '../src/lib/recentlyDeleted';
import { useAppData } from '../src/store/AppDataContext';
import { useAppTheme, useThemedStyles } from '../src/theme/useAppTheme';
import type { AppTheme } from '../src/theme/useAppTheme';

export default function RecentlyDeleted() {
  const { colors, typography } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const { data, restoreDeletedItem, purgeDeletedItems } = useAppData();
  const deleted = data.recentlyDeleted ?? [];
  const habitsFull = habitLimitReached(data.habitReprograms.length);

  function confirmPurge(ids: string[], title: string) {
    confirmDestructive(title, 'This cannot be undone.', 'Delete', () => purgeDeletedItems(ids));
  }

  return (
    <HudScreen>
      <StackHeader title="RECENTLY DELETED" />
      {deleted.length === 0 ? (
        <EmptyState
          icon="trash-outline"
          title="NOTHING DELETED"
          body={`Things you delete wait here for ${RETENTION_DAYS} days, so you can bring them back if you change your mind.`}
        />
      ) : (
        <Text style={typography.bodyMuted}>
          Kept for {RETENTION_DAYS} days, then deleted for good.
        </Text>
      )}

      {DELETED_SECTIONS.map(({ kind, title }) => {
        const entries = deleted.filter((d) => d.kind === kind);
        if (entries.length === 0) return null;
        return (
          <View key={kind} style={styles.section}>
            <Text style={typography.label}>{title}</Text>
            {entries.map((entry) => {
              const left = daysLeft(entry);
              const blocked = kind === 'habitReprograms' && habitsFull;
              const name = describeDeleted(entry);
              return (
                <GlowCard key={entry.item.id} style={styles.entry}>
                  <Text style={styles.name} numberOfLines={2}>
                    {name}
                  </Text>
                  <Text style={typography.caption}>
                    {left} {left === 1 ? 'day' : 'days'} left
                  </Text>
                  {blocked && (
                    <Text style={typography.caption}>
                      You're at the free habit limit. Delete a habit or unlock Alter-Xtra to restore this one.
                    </Text>
                  )}
                  <View style={styles.actions}>
                    <GlowButton
                      label="RESTORE"
                      variant="outline"
                      style={styles.action}
                      disabled={blocked}
                      onPress={() => restoreDeletedItem(entry.item.id)}
                      accessibilityLabel={`Restore ${name}`}
                    />
                    <GlowButton
                      label="DELETE"
                      variant="outline"
                      labelColor={colors.danger}
                      style={styles.deleteAction}
                      onPress={() => confirmPurge([entry.item.id], 'Delete forever?')}
                      accessibilityLabel={`Delete ${name} forever`}
                    />
                  </View>
                </GlowCard>
              );
            })}
          </View>
        );
      })}

      {deleted.length > 0 && (
        <GlowButton
          label="DELETE ALL"
          variant="outline"
          labelColor={colors.danger}
          style={styles.deleteAll}
          onPress={() => confirmPurge(deleted.map((d) => d.item.id), 'Delete everything here forever?')}
        />
      )}
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography }: AppTheme) =>
  StyleSheet.create({
    section: {
      gap: 12,
    },
    entry: {
      gap: 8,
    },
    name: {
      ...typography.bodyStrong,
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 4,
    },
    action: {
      flex: 1,
      paddingVertical: 11,
    },
    deleteAction: {
      flex: 1,
      paddingVertical: 11,
      borderColor: colors.danger,
      boxShadow: 'none',
    },
    deleteAll: {
      borderColor: colors.danger,
      boxShadow: 'none',
    },
  });
