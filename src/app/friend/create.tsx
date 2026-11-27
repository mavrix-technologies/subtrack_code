import { AppButton, AppTextInput, ScreenContainer, ScreenHeader } from '@/components/ui';
import { tokens } from '@/constants/design-tokens';
import { useAppData } from '@/contexts/app-data';
import { useTheme } from '@/contexts/theme';
import { createSplitFriend } from '@/services/splitFriendService';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6'];

export default function CreateSplitFriendScreen() {
  "use no memo";

  const { palette } = useTheme();
  const { user } = useAppData();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const name = displayName.trim();
    if (!name) {
      Alert.alert('Name required', 'Enter how you call this person.');
      return;
    }
    if (!user) return;
    try {
      setSaving(true);
      await createSplitFriend(user.uid, {
        displayName: name,
        email: email.trim() || undefined,
        note: note.trim() || undefined,
        color,
      });
      setSaving(false);
      router.back();
    } catch {
      Alert.alert('Error', 'Could not save profile.');
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      header={
        <ScreenHeader
          title="New split friend"
          rightAction={
            <Pressable
              onPress={handleSave}
              disabled={saving}
              hitSlop={8}
              style={{
                backgroundColor: palette.primary,
                paddingHorizontal: 16,
                paddingVertical: 7,
                borderRadius: tokens.radius.full,
                borderWidth: tokens.border.width,
                borderColor: 'rgba(255, 255, 255, 0.5)',
                ...tokens.shadows.clayButtonPrimary,
                marginRight: 4,
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>
                {saving ? 'Saving...' : 'Save'}
              </Text>
            </Pressable>
          }
        />
      }
    >
      <View style={{ paddingTop: tokens.spacing.md }}>
        <AppTextInput
          label="Display name"
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="e.g. Alex"
          leadingIcon="account-outline"
        />

        <AppTextInput
          label="Email (optional)"
          value={email}
          onChangeText={setEmail}
          placeholder="For payment reminders"
          leadingIcon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <AppTextInput
          label="Note (optional)"
          value={note}
          onChangeText={setNote}
          placeholder="Bank details, handle, etc."
          leadingIcon="note-text-outline"
          multiline
          numberOfLines={3}
        />

        <Text style={[styles.colorLabel, { color: palette.text }]}>Color theme</Text>
        <View style={styles.colorRow}>
          {COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorDot,
                { backgroundColor: c },
                color === c && { borderWidth: 3, borderColor: palette.text },
              ]}
            />
          ))}
        </View>

        <AppButton
          label="Create Friend Profile"
          onPress={handleSave}
          loading={saving}
          variant="primary"
          size="lg"
          style={{ marginTop: tokens.spacing.xxl }}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  colorLabel: {
    fontSize: tokens.typography.caption.fontSize,
    fontWeight: '700',
    marginBottom: tokens.spacing.sm,
    marginTop: tokens.spacing.xs,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
    marginBottom: tokens.spacing.lg,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});
