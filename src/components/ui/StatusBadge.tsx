import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export type StatusVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'primary';

export interface StatusBadgeProps {
  status?: string;
  label?: string;
  variant?: StatusVariant;
  icon?: string;
  dot?: boolean;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

export function StatusBadge({
  status,
  label,
  variant,
  icon,
  dot = false,
  size = 'md',
  style,
}: StatusBadgeProps) {
  const { palette } = useTheme();

  const resolveVariant = (): StatusVariant => {
    if (variant) return variant;
    const lower = (status ?? label ?? '').toLowerCase();
    if (lower.includes('paid') || lower.includes('active') || lower.includes('success')) {
      return 'success';
    }
    if (lower.includes('unpaid') || lower.includes('pending') || lower.includes('warning') || lower.includes('paused')) {
      return 'warning';
    }
    if (lower.includes('overdue') || lower.includes('danger') || lower.includes('error') || lower.includes('cancel')) {
      return 'danger';
    }
    if (lower.includes('draft') || lower.includes('neutral')) {
      return 'neutral';
    }
    return 'primary';
  };

  const currentVariant = resolveVariant();

  const getColors = (): { bg: string; dotColor: string } => {
    switch (currentVariant) {
      case 'success':
        return { bg: palette.mint, dotColor: palette.success };
      case 'warning':
        return { bg: palette.butter, dotColor: palette.warning };
      case 'danger':
        return { bg: palette.peach, dotColor: palette.danger };
      case 'info':
        return { bg: palette.sky, dotColor: palette.cardBlue };
      case 'neutral':
        return { bg: palette.surface, dotColor: palette.muted };
      case 'primary':
      default:
        return { bg: palette.lavender, dotColor: palette.text };
    }
  };

  const colors = getColors();
  const displayLabel = label ?? status ?? '';
  const borderColor = palette.border;

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        {
          backgroundColor: colors.bg,
          borderColor,
        },
        style,
      ]}
    >
      {dot ? (
        <View style={[styles.dot, { backgroundColor: colors.dotColor, borderColor }]} />
      ) : icon ? (
        <Icon source={icon} size={size === 'sm' ? 12 : 14} color={palette.text} />
      ) : null}

      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: palette.text },
        ]}
        numberOfLines={1}
      >
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: tokens.radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    gap: 5,
    ...tokens.shadows.subtle,
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
  },
  text: {
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 12,
  },
});
