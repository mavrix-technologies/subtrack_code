import React, { ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export interface SectionProps {
  title?: string | ReactNode;
  subtitle?: string | ReactNode;
  actionText?: string;
  onAction?: () => void;
  action?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Section({
  title,
  subtitle,
  actionText,
  onAction,
  action,
  children,
  style,
}: SectionProps) {
  const { palette } = useTheme();

  const hasHeader = Boolean(title || subtitle || actionText || action);

  return (
    <View style={[styles.section, style]}>
      {hasHeader && (
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            {typeof title === 'string' ? (
              <Text style={[styles.title, { color: palette.text }]} numberOfLines={1}>
                {title}
              </Text>
            ) : (
              title
            )}
            {subtitle ? (
              typeof subtitle === 'string' ? (
                <Text style={[styles.subtitle, { color: palette.muted }]} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : (
                subtitle
              )
            ) : null}
          </View>

          {action ??
            (actionText && onAction ? (
              <Pressable
                onPress={onAction}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                  pressed && { opacity: 0.92, transform: [{ scale: 0.96 }] },
                ]}
                accessibilityRole="button"
              >
                <Text style={[styles.actionText, { color: palette.primary }]}>{actionText}</Text>
                <Icon source="chevron-right" size={16} color={palette.primary} />
              </Pressable>
            ) : null)}
        </View>
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: tokens.spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacing.md,
    gap: tokens.spacing.sm,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: tokens.typography.titleMedium.fontSize,
    fontWeight: tokens.typography.titleMedium.fontWeight,
    letterSpacing: tokens.typography.titleMedium.letterSpacing,
  },
  subtitle: {
    fontSize: tokens.typography.caption.fontSize,
    fontWeight: tokens.typography.caption.fontWeight,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.border.width,
    ...tokens.shadows.subtle,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
