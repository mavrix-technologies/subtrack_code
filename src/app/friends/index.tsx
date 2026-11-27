import { EmptyState, ScreenHeader } from '@/components/ui';
import { tokens } from '@/constants/design-tokens';
import { useTheme } from '@/contexts/theme';
import { useSplitFriendStore } from '@/store/useSplitFriendStore';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SplitFriendsListScreen() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const styles = useMemo(() => createStyles(palette), [palette]);
  const { friends, isLoading } = useSplitFriendStore();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="Split friends"
        rightAction={
          <Pressable
            onPress={() => router.push('/friend/create')}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: palette.primary },
              pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
            ]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Add friend"
          >
            <Icon source="plus" size={20} color="#FFFFFF" />
          </Pressable>
        }
      />

      <Text style={[styles.hint, { color: palette.muted }]}>
        Create a profile once, then add them to any split. Open a friend to see shared expense history and totals.
      </Text>

      {isLoading && friends.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator color={palette.primary} />
        </View>
      ) : friends.length === 0 ? (
        <EmptyState
          icon="account-group-outline"
          title="No saved friends yet"
          description="Add people from a split expense, or create a profile to easily split future bills."
          actionText="Create profile"
          onAction={() => router.push('/friend/create')}
        />
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: palette.surface, borderColor: palette.border },
                pressed && styles.pressed,
              ]}
              onPress={() => router.push(`/friend/${item.id}`)}
            >
              <View style={[styles.avatar, { backgroundColor: item.color || palette.primary }]}>
                <Text style={styles.avatarTxt}>{(item.displayName[0] || '?').toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.name, { color: palette.text }]} numberOfLines={1}>
                  {item.displayName}
                </Text>
                {item.email ? (
                  <Text style={[styles.email, { color: palette.muted }]} numberOfLines={1}>
                    {item.email}
                  </Text>
                ) : null}
              </View>
              <Icon source="chevron-right" size={20} color={palette.muted} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function createStyles(palette: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: palette.background },
    addBtn: {
      width: 42,
      height: 42,
      borderRadius: tokens.radius.squircle,
      borderWidth: tokens.border.width,
      borderColor: 'rgba(255, 255, 255, 0.5)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 4,
      ...tokens.shadows.clayButtonPrimary,
    },
    hint: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
      marginHorizontal: tokens.layout.screenPadding,
      marginTop: 8,
      marginBottom: 12,
    },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: tokens.layout.screenPadding,
      marginTop: 10,
      padding: tokens.spacing.md,
      borderRadius: tokens.radius.card,
      borderWidth: tokens.border.width,
      gap: 12,
      ...tokens.shadows.neoSubtle,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.985 }],
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: tokens.radius.squircle,
      borderWidth: tokens.border.width,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
    name: { fontSize: 16, fontWeight: '700' },
    email: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  });
}
