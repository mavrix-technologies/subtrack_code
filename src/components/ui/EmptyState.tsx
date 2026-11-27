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
import { AppButton } from './AppButton';

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  actionIcon?: string;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  icon = 'tray',
  title,
  description,
  actionText,
  onAction,
  actionIcon = 'plus',
  style,
}: EmptyStateProps) {
  const { palette } = useTheme();

  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: palette.surface,
            borderColor: highlightRim,
          },
        ]}
      >
        <Icon source={icon} size={36} color={palette.primary} />
      </View>

      <Text style={[styles.title, { color: palette.text }]} numberOfLines={2}>
        {title}
      </Text>

      {description ? (
        <Text style={[styles.description, { color: palette.muted }]} numberOfLines={3}>
          {description}
        </Text>
      ) : null}

      {actionText && onAction ? (
        <AppButton
          label={actionText}
          icon={actionIcon}
          onPress={onAction}
          variant="primary"
          pill
          size="md"
          style={styles.actionBtn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: tokens.spacing.xxxl,
    paddingHorizontal: tokens.spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: tokens.radius.squircle,
    borderWidth: tokens.border.width,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: tokens.spacing.md,
    ...tokens.shadows.clayCard,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: tokens.spacing.xs,
  },
  description: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
  actionBtn: {
    marginTop: tokens.spacing.lg,
  },
});
