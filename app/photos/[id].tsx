import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Image, Modal, Pressable, StyleSheet, Text } from 'react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { HudScreen } from '../../src/components/HudScreen';
import { StackHeader } from '../../src/components/StackHeader';
import { useAppData } from '../../src/store/AppDataContext';
import { useAppTheme, useThemedStyles } from '../../src/theme/useAppTheme';
import type { AppTheme } from '../../src/theme/useAppTheme';

export default function AlbumDetail() {
  const { colors, iconGlow } = useAppTheme();
  const styles = useThemedStyles(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, addPhotosToAlbum } = useAppData();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const album = data.albums.find((a) => a.id === id);

  async function pickImages() {
    // Deliberately no permission request: the system picker runs outside the
    // app and only hands over what's selected, so it needs no library access.
    // Asking anyway would lock out anyone who once tapped "Don't Allow", since
    // iOS never shows that prompt a second time.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && album) {
      addPhotosToAlbum(album.id, result.assets.map((a) => a.uri));
    }
  }

  if (!album) {
    return (
      <HudScreen>
        <StackHeader title="ALBUM" />
        <Text style={styles.empty}>This album no longer exists.</Text>
      </HudScreen>
    );
  }

  return (
    <HudScreen scroll={false}>
      <StackHeader
        title={album.title.toUpperCase()}
        right={
          <Ionicons
            name="add"
            size={22}
            color={colors.glow}
            style={iconGlow}
            onPress={pickImages}
            accessibilityRole="button"
            accessibilityLabel="Add photos"
          />
        }
      />

      {/* A virtualized grid, not every photo mounted into one View — an
          album with hundreds of full-res images stayed smooth this way
          instead of ballooning memory and lagging the scroll. */}
      <FlatList
        style={styles.flatList}
        data={album.photoUris}
        keyExtractor={(uri, i) => `${i}-${uri}`}
        numColumns={3}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.gridContent}
        renderItem={({ item, index }) => (
          <Pressable style={styles.gridTile} onPress={() => setSelectedPhoto(item)} accessibilityRole="button" accessibilityLabel={`Open photo ${index + 1}`}>
            <Image source={{ uri: item }} style={styles.gridImage} accessibilityLabel={`Photo ${index + 1}`} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="images-outline"
            title="NO PHOTOS IN THIS ALBUM"
            body="Add photos from your library and they stay on this device — nothing is uploaded anywhere."
            actionLabel="ADD PHOTOS"
            onAction={pickImages}
          />
        }
      />
      <Modal visible={!!selectedPhoto} transparent animationType="fade" onRequestClose={() => setSelectedPhoto(null)}>
        <Pressable style={{ flex: 1, backgroundColor: '#000000F2', justifyContent: 'center', alignItems: 'center', padding: 16 }} onPress={() => setSelectedPhoto(null)} accessibilityRole="button" accessibilityLabel="Close photo">
          {selectedPhoto && <Image source={{ uri: selectedPhoto }} style={{ width: '100%', height: '82%' }} resizeMode="contain" />}
          <Text style={{ color: '#FFFFFF', marginTop: 18, letterSpacing: 2 }}>TAP TO CLOSE</Text>
        </Pressable>
      </Modal>
    </HudScreen>
  );
}

const makeStyles = ({ colors, typography, glowShadow, iconGlow }: AppTheme) =>
  StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: 12,
    marginTop: 60,
  },
  emptyText: {
    fontFamily: typography.bodyMuted.fontFamily,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
  },
  flatList: {
    flex: 1,
  },
  gridContent: {
    gap: 8,
  },
  gridRow: {
    gap: 8,
  },
  // The percentage has to sit on the tile: on the image it resolves against
  // an unsized wrapper and every photo collapses to 0x0.
  gridTile: {
    width: '31.5%',
    aspectRatio: 1,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
});
