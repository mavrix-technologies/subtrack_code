import React from 'react';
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
import { AnimatedNumberText } from '@/components/common/AnimatedNumberText';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';
import { PastelTint } from './Card';

export interface StatCardProps {
  label: string;
  value: number | string;
  formatter?: (val: number) => string;
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  subtitle?: string;
  onPress?: () => void;
  loading?: boolean;
  changeText?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  pastel?: PastelTint;
  style?: StyleProp<ViewStyle>;
}

export function StatCard({
  label,
  value,
  formatter,
  icon,
  iconColor,
  iconBg,
  subtitle,
  onPress,
  loading = false,
  changeText,
  changeType = 'neutral',
  pastel,
  style,
}: StatCardProps) {
  const { palette } = useTheme();

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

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

  const cardBg = pastel ? getPastelBg(pastel) : palette.surface;
  const defaultIconColor = iconColor ?? palette.primary;
  const defaultIconBg = iconBg ?? (palette.primaryLight || '#FED7AA');
  const borderColor = palette.border;

  return (
    <Pressable
      onPress={onPress ? handlePress : undefined}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: cardBg, borderColor },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={styles.topRow}>
        {icon ? (
          <View style={[styles.iconBox, { backgroundColor: defaultIconBg, borderColor }]}>
            <Icon source={icon} size={18} color={defaultIconColor} />
          </View>
        ) : null}
        <Text style={[styles.label, { color: palette.text }]} numberOfLines={1}>
          {label}
        </Text>
      </View>

      <View style={styles.valueRow}>
        {typeof value === 'number' ? (
          <AnimatedNumberText
            value={value}
            formatter={formatter}
            style={[styles.value, { color: palette.text }]}
            loading={loading}
            placeholder="--"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          />
        ) : (
          <Text
            style={[styles.value, { color: palette.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {value}
          </Text>
        )}
      </View>

      {changeText || subtitle ? (
        <View style={styles.bottomRow}>
          {changeText ? (
            <View
              style={[
                styles.changePill,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  {
                    color:
                      changeType === 'positive'
                        ? palette.success
                        : changeType === 'negative'
                        ? palette.danger
                        : palette.text,
                  },
                ]}
              >
                {changeText}
              </Text>
            </View>
          ) : null}
          {subtitle ? (
            <Text style={[styles.subtitle, { color: palette.muted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.layout.cardRadius,
    borderWidth: tokens.border.width,
    padding: tokens.spacing.md,
    minHeight: 110,
    justifyContent: 'space-between',
    ...tokens.shadows.card,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.squircle,
    borderWidth: tokens.border.width,
    alignItems: 'center',
    justifyContent: 'center',
    ...tokens.shadows.subtle,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
    flex: 1,
  },
  valueRow: {
    marginTop: tokens.spacing.xs,
    marginBottom: tokens.spacing.xs,
  },
  value: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    marginTop: 2,
  },
  changePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.border.width,
  },
  changeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
});
