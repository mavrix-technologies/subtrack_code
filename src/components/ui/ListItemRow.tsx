import React, { ReactNode } from 'react';
import {
  Pressable,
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

export interface ListItemRowProps {
  title: string | ReactNode;
  subtitle?: string | ReactNode;
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  leftElement?: ReactNode;
  value?: string | ReactNode;
  rightElement?: ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
  bottomDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ListItemRow({
  title,
  subtitle,
  icon,
  iconColor,
  iconBg,
  leftElement,
  value,
  rightElement,
  showChevron = false,
  onPress,
  bottomDivider = false,
  style,
}: ListItemRowProps) {
  const { palette } = useTheme();

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const defaultIconColor = iconColor ?? palette.primary;
  const defaultIconBg = iconBg ?? (palette.primaryLight || '#FFEDD5');
  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

  const content = (
    <View
      style={[
        styles.row,
        bottomDivider && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: palette.isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
        },
        style,
      ]}
    >
      <View style={styles.left}>
        {leftElement ??
          (icon ? (
            <View style={[styles.iconBox, { backgroundColor: defaultIconBg, borderColor: highlightRim }]}>
              <Icon source={icon} size={20} color={defaultIconColor} />
            </View>
          ) : null)}

        <View style={styles.textBlock}>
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
      </View>

      <View style={styles.right}>
        {typeof value === 'string' ? (
          <Text style={[styles.value, { color: palette.text }]} numberOfLines={1}>
            {value}
          </Text>
        ) : (
          value
        )}
        {rightElement}
        {showChevron ? (
          <Icon source="chevron-right" size={20} color={palette.muted} />
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.sm,
    gap: tokens.spacing.md,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    flex: 1,
    minWidth: 0,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: tokens.radius.squircle,
    borderWidth: tokens.border.width,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...tokens.shadows.claySubtle,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    flexShrink: 0,
  },
  value: {
    fontSize: 15,
    fontWeight: '800',
  },
});
