import React, { ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export interface ScreenHeaderProps {
  title: string | ReactNode;
  subtitle?: string | ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: ReactNode;
  centerTitle?: boolean;
  style?: StyleProp<ViewStyle>;
  backIcon?: string;
  backButtonBg?: string;
  bordered?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightAction,
  centerTitle = true,
  style,
  backIcon = 'chevron-left',
  backButtonBg,
  bordered = true,
}: ScreenHeaderProps) {
  const { palette } = useTheme();

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: palette.background,
          borderBottomWidth: bordered ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: palette.isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
        },
        style,
      ]}
    >
      <View style={styles.leftSlot}>
        {showBack ? (
          <Pressable
            onPress={handleBack}
            hitSlop={12}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: backButtonBg || palette.surface,
                borderColor: highlightRim,
              },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Icon source={backIcon} size={22} color={palette.text} />
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.centerSlot, !centerTitle && styles.alignLeft]}>
        {typeof title === 'string' ? (
          <Text
            style={[styles.title, { color: palette.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
        ) : (
          title
        )}
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <Text
              style={[styles.subtitle, { color: palette.muted }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : (
            subtitle
          )
        ) : null}
      </View>

      <View style={styles.rightSlot}>{rightAction ?? null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md,
  },
  leftSlot: {
    width: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.xs,
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  rightSlot: {
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: tokens.radius.squircle,
    borderWidth: tokens.border.width,
    alignItems: 'center',
    justifyContent: 'center',
    ...tokens.shadows.claySubtle,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.95 }, { translateY: 1.5 }],
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
});
