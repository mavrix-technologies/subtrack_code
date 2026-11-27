import React, { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type NotificationBadgeButtonProps = {
  count: number;
  onPress: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function NotificationBadgeButton({
  count,
  onPress,
  children,
  style,
}: NotificationBadgeButtonProps) {
  const visible = count > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={visible ? `${count} notifications` : 'Notifications'}
      onPress={onPress}
      style={({ pressed }) => [
        styles.trigger,
        style,
        pressed && { opacity: 0.9, transform: [{ scale: 0.94 }] },
      ]}
    >
      {children}
      {visible && (
        <View pointerEvents="none" style={styles.badge}>
          <View style={styles.badgeDot}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {count > 9 ? '9+' : count}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -7,
    zIndex: 10,
  },
  badgeDot: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F97316',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0,
  },
});
