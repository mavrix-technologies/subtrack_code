import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export interface FilterChipItem {
  id: string;
  label: string;
  icon?: string;
  count?: number;
}

export interface FilterChipBarProps {
  items: FilterChipItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function FilterChipBar({
  items,
  selectedId,
  onSelect,
  style,
  contentContainerStyle,
}: FilterChipBarProps) {
  const { palette } = useTheme();

  const handleSelect = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(id);
  };

  return (
    <View style={[styles.wrapper, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      >
        {items.map((item) => {
          const isSelected = item.id === selectedId;
          const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item.id)}
              style={({ pressed }) => [
                styles.chip,
                isSelected
                  ? {
                      backgroundColor: palette.primary,
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      ...tokens.shadows.clayButtonPrimary,
                    }
                  : {
                      backgroundColor: palette.surface,
                      borderColor: highlightRim,
                      ...tokens.shadows.claySubtle,
                    },
                pressed && styles.pressed,
              ]}
            >
              {item.icon ? (
                <Icon
                  source={item.icon}
                  size={16}
                  color={isSelected ? '#FFFFFF' : palette.text}
                />
              ) : null}

              <Text
                style={[
                  styles.label,
                  {
                    color: isSelected ? '#FFFFFF' : palette.text,
                    fontWeight: isSelected ? '800' : '700',
                  },
                ]}
              >
                {item.label}
              </Text>

              {typeof item.count === 'number' && item.count > 0 ? (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: isSelected
                        ? 'rgba(255, 255, 255, 0.28)'
                        : (palette.primaryLight || '#FFEDD5'),
                      borderColor: isSelected ? 'rgba(255, 255, 255, 0.4)' : highlightRim,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: isSelected ? '#FFFFFF' : palette.primary },
                    ]}
                  >
                    {item.count}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: tokens.spacing.md,
  },
  scrollContent: {
    paddingHorizontal: tokens.layout.screenPadding,
    gap: tokens.spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    paddingHorizontal: 16,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.border.width,
    gap: 6,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.96 }, { translateY: 1 }],
  },
  label: {
    fontSize: 13,
    letterSpacing: 0.2,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: tokens.radius.full,
    marginLeft: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
