import { MD3LightTheme } from 'react-native-paper';

export const lightPalette = {
  isDark: false,
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#1F2937',
  muted: '#9CA3AF',
  line: '#E5E7EB',         // slightly darker than before for visibility
  border: '#E5E7EB',       // explicit border token — kept subtle for non-home screens
  // Alias tokens used by screens — map to standard border/primary
  clayBorder: '#E5E7EB',
  clayRim: '#E5E7EB',
  clayShadow: '#00000010',
  inputBg: '#FFFFFF',
  primary: '#FF5C00',      // Signature Electric Orange
  primaryDark: '#EA580C',
  primaryLight: '#FF8C42', // Lighter orange accent
  navBackground: '#111827',
  // Pastel tokens used by Card.tsx and other components
  lavender: '#DDD6FE',
  butter: '#FEF08A',
  mint: '#BBF7D0',
  peach: '#FED7AA',
  sky: '#BAE6FD',
  pastelLavender: '#DDD6FE',
  pastelButter: '#FEF08A',
  pastelMint: '#BBF7D0',
  pastelPeach: '#FED7AA',
  pastelSky: '#BAE6FD',
  cardBlue: '#93B0FF',
  cardYellow: '#FFD166',
  cardTeal: '#06D6A0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const darkPalette = {
  isDark: true,
  background: '#0F0F0F',
  surface: '#1C1C1E',
  text: '#F9FAFB',
  muted: '#6B7280',
  line: '#2C2C2E',
  border: '#3A3A3C',       // visible border in dark mode
  // Alias tokens
  clayBorder: '#3A3A3C',
  clayRim: '#3A3A3C',
  clayShadow: '#00000040',
  inputBg: '#2C2C2E',      // input fields slightly lighter than surface
  primary: '#FF6B00',      // Slightly warmer orange for dark mode
  primaryDark: '#EA580C',
  primaryLight: '#FF8C42',
  navBackground: '#000000',
  // Pastel tokens
  lavender: 'rgba(168, 85, 247, 0.25)',
  butter: 'rgba(254, 240, 138, 0.25)',
  mint: 'rgba(74, 222, 128, 0.25)',
  peach: 'rgba(254, 215, 170, 0.25)',
  sky: 'rgba(186, 230, 253, 0.25)',
  pastelLavender: 'rgba(168, 85, 247, 0.25)',
  pastelButter: 'rgba(254, 240, 138, 0.15)',
  pastelMint: 'rgba(74, 222, 128, 0.15)',
  pastelPeach: 'rgba(254, 215, 170, 0.15)',
  pastelSky: 'rgba(186, 230, 253, 0.15)',
  cardBlue: '#5C7CFA',
  cardYellow: '#FAB005',
  cardTeal: '#20C997',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export type Palette = typeof lightPalette;

export const subtrackTheme = {
  ...MD3LightTheme,
  roundness: 16,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightPalette.primary,
    secondary: lightPalette.navBackground,
    tertiary: lightPalette.success,
    background: lightPalette.background,
    surface: lightPalette.surface,
    surfaceVariant: '#FFFFFF',
    outline: lightPalette.line,
    error: lightPalette.danger,
  },
};
