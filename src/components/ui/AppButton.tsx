import React, { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'butter' | 'mint' | 'lavender';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps {
  label?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  pill?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export function AppButton({
  label,
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  pill = false,
  onPress,
  style,
  labelStyle,
}: AppButtonProps) {
  const { palette } = useTheme();

  const handlePress = () => {
    if (!loading && !disabled && onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getVariantStyles = (): { button: ViewStyle; text: TextStyle; iconColor: string } => {
    const borderColor = palette.isDark ? '#FFFFFF' : '#0A0A0A';
    switch (variant) {
      case 'danger':
        return {
          button: {
            backgroundColor: palette.danger,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: '#FFFFFF', fontWeight: '800' },
          iconColor: '#FFFFFF',
        };
      case 'butter':
        return {
          button: {
            backgroundColor: palette.butter,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: '#0A0A0A', fontWeight: '800' },
          iconColor: '#0A0A0A',
        };
      case 'mint':
        return {
          button: {
            backgroundColor: palette.mint,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: palette.isDark ? '#FFFFFF' : '#0A0A0A', fontWeight: '800' },
          iconColor: palette.isDark ? '#FFFFFF' : '#0A0A0A',
        };
      case 'lavender':
        return {
          button: {
            backgroundColor: palette.lavender,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: palette.isDark ? '#FFFFFF' : '#0A0A0A', fontWeight: '800' },
          iconColor: palette.isDark ? '#FFFFFF' : '#0A0A0A',
        };
      case 'outline':
        return {
          button: {
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: palette.text, fontWeight: '800' },
          iconColor: palette.primary,
        };
      case 'ghost':
        return {
          button: {
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
          text: { color: palette.primary, fontWeight: '800' },
          iconColor: palette.primary,
        };
      case 'secondary':
        return {
          button: {
            backgroundColor: palette.surface,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: palette.text, fontWeight: '800' },
          iconColor: palette.primary,
        };
      case 'primary':
      default:
        return {
          button: {
            backgroundColor: palette.primary,
            borderWidth: 2,
            borderColor,
            ...tokens.shadows.buttonPrimary,
          },
          text: { color: '#FFFFFF', fontWeight: '900' },
          iconColor: '#FFFFFF',
        };
    }
  };

  const bRadius = pill ? tokens.radius.full : tokens.layout.buttonRadius;

  const getSizeStyles = (): { button: ViewStyle; text: TextStyle; iconSize: number } => {
    switch (size) {
      case 'sm':
        return {
          button: {
            height: 38,
            paddingHorizontal: tokens.spacing.md,
            borderRadius: bRadius,
          },
          text: {
            fontSize: 13,
            fontWeight: '800',
          },
          iconSize: 16,
        };
      case 'lg':
        return {
          button: {
            height: 54,
            paddingHorizontal: tokens.spacing.xxl,
            borderRadius: bRadius,
          },
          text: {
            fontSize: 16,
            fontWeight: '800',
          },
          iconSize: 22,
        };
      case 'md':
      default:
        return {
          button: {
            height: 48,
            paddingHorizontal: tokens.spacing.lg,
            borderRadius: bRadius,
          },
          text: {
            fontSize: 15,
            fontWeight: '800',
          },
          iconSize: 18,
        };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();

  const iconElement = icon ? (
    <Icon source={icon} size={sStyles.iconSize} color={vStyles.iconColor} />
  ) : null;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        vStyles.button,
        sStyles.button,
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={vStyles.iconColor}
          style={styles.spinner}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' ? iconElement : null}
          {label ? (
            <Text
              style={[
                styles.text,
                vStyles.text,
                sStyles.text,
                labelStyle,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          ) : (
            children
          )}
          {icon && iconPosition === 'right' ? iconElement : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.sm,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  text: {
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  spinner: {
    marginVertical: 2,
  },
});
