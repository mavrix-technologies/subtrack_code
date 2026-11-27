import { ViewStyle, TextStyle } from 'react-native';

/**
 * Universal Neo-Brutalism Theme Engine for SubTrack
 * Provides bold outlines, hard offset drop-shadows (0 blur), vibrant punchy colors,
 * and tactile mechanical button depression effects.
 */
export const neoTokens = {
  borders: {
    thin: {
      borderWidth: 1.5,
      borderColor: '#0A0A0A',
    },
    default: {
      borderWidth: 2.5,
      borderColor: '#0A0A0A',
    },
    thick: {
      borderWidth: 3.5,
      borderColor: '#0A0A0A',
    },
    dark: {
      borderWidth: 2.5,
      borderColor: '#FFFFFF',
    },
    darkThick: {
      borderWidth: 3.5,
      borderColor: '#FFFFFF',
    },
  },

  radius: {
    sharp: 0,
    xs: 6,
    sm: 10,
    md: 14,
    lg: 20,
    full: 9999,
  },

  shadows: {
    // Hard offset 2D drop-shadows with 0 blur - the hallmark of Neo-Brutalism
    sm: {
      shadowColor: '#000000',
      shadowOffset: { width: 2.5, height: 2.5 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 3,
    } as ViewStyle,
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 5,
    } as ViewStyle,
    lg: {
      shadowColor: '#000000',
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 8,
    } as ViewStyle,
    pressed: {
      shadowColor: '#000000',
      shadowOffset: { width: 1, height: 1 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 1,
    } as ViewStyle,
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    } as ViewStyle,

    // Dark mode high-contrast hard shadows
    darkSm: {
      shadowColor: '#000000',
      shadowOffset: { width: 2.5, height: 2.5 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 3,
    } as ViewStyle,
    darkDefault: {
      shadowColor: '#000000',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 5,
    } as ViewStyle,
  },

  colors: {
    canvasLight: '#FFFDF7',
    canvasDark: '#0C0D14',
    cardLight: '#FFFFFF',
    cardDark: '#161824',
    inkBlack: '#0A0A0A',
    inkWhite: '#FFFFFF',

    // Signature Neo-Brutalism High-Voltage Colors
    orange: '#FF5C00',
    yellow: '#FFE600',
    purple: '#A855F7',
    cyan: '#38BDF8',
    mint: '#4ADE80',
    coral: '#FB7185',
    blue: '#3B82F6',
    lime: '#A3E635',
  },
};

/**
 * Universal Neo-Brutalism Card Generator
 */
export function neoCardStyle(
  isDark = false,
  bgColor?: string,
  shadowSize: 'sm' | 'default' | 'lg' = 'default'
): ViewStyle {
  const border = isDark ? neoTokens.borders.dark : neoTokens.borders.default;
  const shadow = neoTokens.shadows[shadowSize];
  const bg = bgColor || (isDark ? neoTokens.colors.cardDark : neoTokens.colors.cardLight);

  return {
    backgroundColor: bg,
    borderWidth: border.borderWidth,
    borderColor: border.borderColor,
    borderRadius: neoTokens.radius.md,
    ...shadow,
  };
}

/**
 * Universal Neo-Brutalism Button Style with Mechanical Click Feedback
 */
export function neoButtonStyle(
  isDark = false,
  bgColor = neoTokens.colors.orange,
  isPressed = false,
  shadowSize: 'sm' | 'default' = 'default'
): ViewStyle {
  const border = isDark ? neoTokens.borders.dark : neoTokens.borders.default;
  const shadow = isPressed ? neoTokens.shadows.pressed : neoTokens.shadows[shadowSize];

  return {
    backgroundColor: bgColor,
    borderWidth: border.borderWidth,
    borderColor: border.borderColor,
    borderRadius: neoTokens.radius.sm,
    ...shadow,
    transform: isPressed ? [{ translateX: 2.5 }, { translateY: 2.5 }] : [],
  };
}

/**
 * Universal Neo-Brutalism Badge Pill Style
 */
export function neoBadgeStyle(
  isDark = false,
  bgColor = neoTokens.colors.yellow
): ViewStyle {
  return {
    backgroundColor: bgColor,
    borderWidth: 1.8,
    borderColor: isDark ? '#FFFFFF' : '#0A0A0A',
    borderRadius: neoTokens.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  };
}
