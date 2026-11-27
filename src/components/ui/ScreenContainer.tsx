import React, { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControlProps,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export interface ScreenContainerProps {
  children: ReactNode;
  scrollable?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  refreshControl?: React.ReactElement<RefreshControlProps>;
  keyboardAvoiding?: boolean;
  keyboardVerticalOffset?: number;
  showsVerticalScrollIndicator?: boolean;
  fullWidth?: boolean;
}

export function ScreenContainer({
  children,
  scrollable = true,
  header,
  footer,
  style,
  contentContainerStyle,
  edges = ['top', 'bottom'],
  refreshControl,
  keyboardAvoiding = true,
  keyboardVerticalOffset,
  showsVerticalScrollIndicator = false,
  fullWidth = false,
}: ScreenContainerProps) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  const includeTop = edges.includes('top');
  const includeBottom = edges.includes('bottom');
  const includeLeft = edges.includes('left');
  const includeRight = edges.includes('right');

  const containerPadding: ViewStyle = {
    paddingTop: includeTop ? insets.top : 0,
    paddingBottom: includeBottom ? insets.bottom : 0,
    paddingLeft: includeLeft ? insets.left : 0,
    paddingRight: includeRight ? insets.right : 0,
  };

  const innerContent = (
    <View
      style={[
        styles.inner,
        !fullWidth && styles.padded,
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const body = scrollable ? (
    <ScrollView
      style={styles.scroller}
      contentContainerStyle={[
        styles.scrollContent,
        !includeBottom && { paddingBottom: insets.bottom + tokens.spacing.xl },
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      refreshControl={refreshControl}
      contentInsetAdjustmentBehavior="never"
    >
      {innerContent}
    </ScrollView>
  ) : (
    <View style={[styles.fixed, contentContainerStyle]}>{innerContent}</View>
  );

  const wrapped = (
    <View style={[styles.screen, { backgroundColor: palette.background }, containerPadding, style]}>
      {header}
      {body}
      {footer}
    </View>
  );

  if (keyboardAvoiding) {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={
          keyboardVerticalOffset ?? (Platform.OS === 'ios' ? 12 : 0)
        }
      >
        {wrapped}
      </KeyboardAvoidingView>
    );
  }

  return wrapped;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  scroller: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: tokens.spacing.xxxl,
  },
  fixed: {
    flex: 1,
  },
  inner: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    maxWidth: tokens.layout.maxContentWidth,
  },
  padded: {
    paddingHorizontal: tokens.layout.screenPadding,
  },
});
