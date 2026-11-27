import { StyleSheet, ViewStyle } from 'react-native';

export const tokens = {
  spacing: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    hero: 40,
  },
  radius: {
    none: 0,
    xs: 6,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    card: 20,
    squircle: 16,
    button: 14,
    input: 14,
    chip: 9999,
    full: 9999,
  },
  typography: {
    hero: {
      fontSize: 34,
      fontWeight: '800' as const,
      letterSpacing: -0.6,
    },
    titleLarge: {
      fontSize: 24,
      fontWeight: '800' as const,
      letterSpacing: -0.4,
    },
    titleMedium: {
      fontSize: 18,
      fontWeight: '700' as const,
      letterSpacing: -0.2,
    },
    titleSmall: {
      fontSize: 16,
      fontWeight: '600' as const,
      letterSpacing: -0.1,
    },
    bodyLarge: {
      fontSize: 15,
      fontWeight: '600' as const,
    },
    body: {
      fontSize: 14,
      fontWeight: '500' as const,
    },
    bodySmall: {
      fontSize: 13,
      fontWeight: '500' as const,
    },
    caption: {
      fontSize: 12,
      fontWeight: '600' as const,
    },
    micro: {
      fontSize: 10,
      fontWeight: '700' as const,
    },
  },
  layout: {
    screenPadding: 16,
    maxContentWidth: 600,
    cardRadius: 20,
    inputRadius: 14,
    buttonRadius: 14,
    chipRadius: 9999,
    squircleRadius: 16,
  },
  border: {
    width: 2,
    colorLight: '#0A0A0A',
    colorDark: '#FFFFFF',
    highlightLight: '#0A0A0A',
    highlightDark: '#FFFFFF',
    outlineSoft: '#0A0A0A',
  },
  shadows: {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    } as ViewStyle,
    /* Universal Neo-Brutalism 0-Blur Hard Offset Shadows */
    subtle: {
      shadowColor: '#000000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 2,
    } as ViewStyle,
    soft: {
      shadowColor: '#000000',
      shadowOffset: { width: 3, height: 3 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 3,
    } as ViewStyle,
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 5,
    } as ViewStyle,
    floating: {
      shadowColor: '#000000',
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 8,
    } as ViewStyle,
    inset: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 2,
      elevation: 0,
    } as ViewStyle,
    buttonPrimary: {
      shadowColor: '#000000',
      shadowOffset: { width: 3, height: 3 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 4,
    } as ViewStyle,
    /* Tactile Neo-Brutalism Hard Shadows for Clay Aliases */
    claySubtle: {
      shadowColor: '#000000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 2,
    } as ViewStyle,
    clayCard: {
      shadowColor: '#000000',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 5,
    } as ViewStyle,
    clayFloating: {
      shadowColor: '#000000',
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 8,
    } as ViewStyle,
    clayButtonPrimary: {
      shadowColor: '#000000',
      shadowOffset: { width: 3, height: 3 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 4,
    } as ViewStyle,
    clayInset: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 2,
      elevation: 0,
    } as ViewStyle,
    /* Universal Neo-Brutalism Hard Shadows */
    neoSubtle: {
      shadowColor: '#000000',
      shadowOffset: { width: 2.5, height: 2.5 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 3,
    } as ViewStyle,
    neoCard: {
      shadowColor: '#000000',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 5,
    } as ViewStyle,
    neoFloating: {
      shadowColor: '#000000',
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 8,
    } as ViewStyle,
    neoPressed: {
      shadowColor: '#000000',
      shadowOffset: { width: 1, height: 1 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 1,
    } as ViewStyle,
  },
} as const;

export { neoTokens, neoCardStyle, neoButtonStyle, neoBadgeStyle } from './neo-brutalism';

export type AppTokens = typeof tokens;
