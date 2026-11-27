import * as Haptics from 'expo-haptics';
import { router, Tabs } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type AppTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

const tabItems: Record<string, { icon: string; selectedIcon: string; label: string }> = {
  index:         { icon: 'view-dashboard-outline', selectedIcon: 'view-dashboard',  label: 'Home' },
  assistant:     { icon: 'bell-ring-outline',       selectedIcon: 'bell-ring',      label: 'AI Remind' },
  subscriptions: { icon: 'repeat',                 selectedIcon: 'repeat',          label: 'Subs' },
  expenses:      { icon: 'wallet-outline',          selectedIcon: 'wallet',          label: 'Expenses' },
  invoices:      { icon: 'receipt-text-outline',    selectedIcon: 'receipt-text',    label: 'Invoices' },
  settings:      { icon: 'cog-outline',             selectedIcon: 'cog',             label: 'Settings' },
};

const tabs = ['index', 'subscriptions', 'expenses', 'invoices', 'assistant'];

function TabButton({
  route,
  focused,
  onPress,
  palette,
}: {
  route: { key: string; name: string };
  focused: boolean;
  onPress: () => void;
  palette: ReturnType<typeof useTheme>['palette'];
}) {
  "use no memo";

  const item = tabItems[route.name];

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  if (!item) return null;

  return (
    <Pressable
      key={route.key}
      onPress={handlePress}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 4,
          paddingHorizontal: 4,
          flex: 1,
          minWidth: 0,
        },
        pressed && { transform: [{ scale: 0.95 }] },
      ]}
    >
      <View style={{ alignItems: 'center', gap: 3, minWidth: 0 }}>
        <View
          style={{
            minWidth: 46,
            height: 32,
            borderRadius: tokens.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: focused
              ? (palette.isDark ? '#FF6B00' : '#FF5C00')
              : 'transparent',
            borderWidth: 0,
            ...(focused ? tokens.shadows.subtle : {}),
          }}
        >
          <Icon
            source={focused ? item.selectedIcon : item.icon}
            size={22}
            color={focused ? '#FFFFFF' : palette.muted}
          />
        </View>
        <Text
          style={{
            fontSize: 11,
            fontWeight: focused ? '900' : '700',
            color: focused ? (palette.isDark ? '#FFFFFF' : '#FF5C00') : palette.muted,
            letterSpacing: 0.1,
          }}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </View>
    </Pressable>
  );
}

function AppTabBar({ state, descriptors, navigation }: AppTabBarProps) {
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const focusedRoute = state.routes[state.index];
  const focusedOptions = descriptors[focusedRoute.key]?.options;
  const focusedTabBarStyle = StyleSheet.flatten(focusedOptions?.tabBarStyle as any);

  if (focusedTabBarStyle?.display === 'none') {
    return null;
  }

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: palette.surface,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        borderTopWidth: 2.5,
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderTopColor: palette.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 12,
        paddingTop: 8,
        paddingBottom: Math.max(12, insets.bottom + 4),
        ...tokens.shadows.floating,
      }}
    >
      {tabs.map((name) => {
        const route = state.routes.find((r) => r.name === name);
        if (!route) return null;
        const index = state.routes.indexOf(route);
        return (
          <TabButton
            key={route.key}
            route={route}
            focused={state.index === index}
            onPress={() => navigation.navigate(name)}
            palette={palette}
          />
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { palette } = useTheme();
  const headerIconButton = {
    width: 40,
    height: 40,
    borderRadius: tokens.radius.squircle,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: tokens.border.width,
    borderColor: palette.border,
    ...tokens.shadows.subtle,
  };
  const headerIconButtonNeutral = {
    ...headerIconButton,
    backgroundColor: palette.surface,
  };
  const headerIconButtonPrimary = {
    ...headerIconButton,
    backgroundColor: palette.primary,
    borderWidth: 0,
    ...tokens.shadows.buttonPrimary,
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: palette.background,
        },
        headerTitleStyle: { color: palette.text, fontWeight: '800' },
        headerTintColor: palette.text,
        /** Same background as app to avoid a flash between tab panels */
        sceneStyle: { backgroundColor: palette.background },
        /** Keep tab scenes mounted so switching tabs feels instant, not blank-then-paint */
        lazy: false,
        freezeOnBlur: false,
      }}
      tabBar={(props) => <AppTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Tabs.Screen name="assistant" options={{ title: 'AI Remind', tabBarStyle: { display: 'none' } }} />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: 'Subscriptions',
          headerRight: () => (
            <Pressable
              style={({ pressed }) => [
                headerIconButtonPrimary,
                { marginRight: 16 },
                pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/add');
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Add subscription"
            >
              <Icon source="plus" size={20} color="#FFFFFF" />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: 'Expenses',
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 16 }}>
              <Pressable
                style={({ pressed }) => [
                  headerIconButtonNeutral,
                  pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/friends');
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Split friends"
              >
                <Icon source="account-heart-outline" size={20} color={palette.text} />
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  headerIconButtonPrimary,
                  pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/add-expense');
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Add expense"
              >
                <Icon source="plus" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Invoices',
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 16 }}>
              <Pressable
                style={({ pressed }) => [
                  headerIconButtonNeutral,
                  pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/invoice/scan');
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Scan invoice receipt"
              >
                <Icon source="camera-outline" size={20} color={palette.text} />
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  headerIconButtonPrimary,
                  pressed && { opacity: 0.92, transform: [{ scale: 0.94 }] },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/invoice/create');
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Create invoice"
              >
                <Icon source="plus" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          ),
        }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
