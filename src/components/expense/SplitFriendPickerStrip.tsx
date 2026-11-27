import type { SplitFriend } from '@/types/splitFriend';
import { tokens } from '@/constants/design-tokens';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from 'react-native-paper';

import type { Palette } from '@/constants/subtrack-theme';

export function SplitFriendPickerStrip({
  friends,
  palette,
  onPickFriend,
  onOpenFriends,
}: {
  friends: SplitFriend[];
  palette: Palette;
  onPickFriend: (friend: SplitFriend) => void;
  onOpenFriends: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.rowTitle}>
        <Icon source="account-heart-outline" size={22} color={palette.text} />
        <Text style={[styles.title, { color: palette.muted }]}>Saved split friends</Text>
        <Pressable onPress={onOpenFriends} hitSlop={8} style={styles.manageBtn}>
          <Text style={[styles.manageTxt, { color: palette.text }]}>Manage</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Pressable
          onPress={onOpenFriends}
          style={[styles.chip, { borderColor: palette.clayBorder, backgroundColor: palette.surface }]}
        >
          <Icon source="plus" size={18} color={palette.primary} />
          <Text style={[styles.chipTxt, { color: palette.primary }]}>New profile</Text>
        </Pressable>
        {/* react-doctor-disable-next-line react-doctor/rn-no-scrollview-mapped-list */}
        {friends.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => onPickFriend(f)}
            style={[styles.chip, { borderColor: palette.line, backgroundColor: palette.surface }]}
          >
            <Text style={[styles.chipTxt, { color: palette.text }]} numberOfLines={1}>
              {f.displayName}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingHorizontal: 16, paddingBottom: 6, paddingTop: 2 },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 12, fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase' },
  manageBtn: { paddingVertical: 6, paddingLeft: 8 },
  manageTxt: { fontSize: 13, fontWeight: '800' },
  scroll: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.border.width,
    maxWidth: 240,
    minHeight: 42,
    justifyContent: 'center',
    ...tokens.shadows.neoSubtle,
  },
  chipTxt: { fontSize: 14, fontWeight: '800' },
});
