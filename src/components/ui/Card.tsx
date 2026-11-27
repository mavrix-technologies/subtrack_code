import React, { ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export type CardVariant = 'default' | 'flat' | 'tinted' | 'outlined' | 'neo';
export type PastelTint = 'lavender' | 'butter' | 'mint' | 'peach' | 'sky' | 'white';

export interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  interactive?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  tintColor?: string;
  pastel?: PastelTint;
  padding?: keyof typeof tokens.spacing;
}

export function Card({
  children,
  variant = 'default',
  interactive = false,
  onPress,
  style,
  tintColor,
  pastel,
  padding = 'lg',
}: CardProps) {
  const { palette } = useTheme();

  const getPastelBg = (name?: PastelTint): string => {
    switch (name) {
      case 'butter':
        return palette.butter;
      case 'mint':
        return palette.mint;
      case 'lavender':
        return palette.lavender;
      case 'peach':
        return palette.peach;
      case 'sky':
        return palette.sky;
      case 'white':
      default:
        return palette.surface;
    }
  };

  const getVariantStyle = (): ViewStyle => {
    const bg = tintColor || (pastel ? getPastelBg(pastel) : palette.surface);
    switch (variant) {
      case 'flat':
        return {
          backgroundColor: bg,
          borderWidth: 2,
          borderColor: palette.border,
        };
      case 'outlined':
        return {
          backgroundColor: palette.surface,
          borderWidth: 2,
          borderColor: palette.border,
          ...tokens.shadows.subtle,
        };
      case 'tinted':
        return {
          backgroundColor: bg,
          borderWidth: 2,
          borderColor: palette.border,
          ...tokens.shadows.card,
        };
      case 'neo':
        return {
          backgroundColor: bg,
          borderWidth: 2.5,
          borderColor: palette.isDark ? '#FFFFFF' : '#0A0A0A',
          ...tokens.shadows.floating,
        };
      case 'default':
      default:
        return {
          backgroundColor: bg,
          borderWidth: 2,
          borderColor: palette.border,
          ...tokens.shadows.card,
        };
    }
  };

  const cardPadding = tokens.spacing[padding];

  if (interactive || onPress) {
    return (
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress?.();
        }}
        style={({ pressed }) => [
          styles.card,
          getVariantStyle(),
          { padding: cardPadding },
          pressed && styles.pressed,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, getVariantStyle(), { padding: cardPadding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  pressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
    shadowOffset: { width: 1, height: 1 },
    elevation: 1,
  },
});
