import React, { memo, useCallback } from 'react';
import {
  View, Text, Pressable, StyleSheet, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
} from 'react-native-reanimated';
import { Brand, Spacing, Radius } from '@/constants/brand';

export type TabName = 'home' | 'search' | 'bookings' | 'saved' | 'profile';

const TABS: { name: TabName; label: string; icon: string; activeIcon: string }[] = [
  { name: 'home', label: 'Home', icon: '🏠', activeIcon: '🏠' },
  { name: 'search', label: 'Search', icon: '🔍', activeIcon: '🔍' },
  { name: 'bookings', label: 'Bookings', icon: '📅', activeIcon: '📅' },
  { name: 'saved', label: 'Saved', icon: '🤍', activeIcon: '❤️' },
  { name: 'profile', label: 'Profile', icon: '👤', activeIcon: '👤' },
];

const TabItem = memo(function TabItem({
  tab,
  active,
  onPress,
}: {
  tab: (typeof TABS)[number];
  active: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const dotScale = useSharedValue(active ? 1 : 0);

  React.useEffect(() => {
    dotScale.value = withSpring(active ? 1 : 0, { damping: 12 });
  }, [active]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: dotScale.value }] }));

  const handlePress = useCallback(() => {
    scale.value = withSpring(0.8, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    onPress();
  }, [onPress]);

  return (
    <Pressable
      style={styles.tabItem}
      onPress={handlePress}
      accessibilityLabel={tab.label}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}>
      <Animated.View style={[styles.iconWrap, active && styles.iconWrapActive, iconStyle]}>
        <Text style={styles.tabIcon}>{active ? tab.activeIcon : tab.icon}</Text>
      </Animated.View>
      <Animated.View style={[styles.activeDot, dotStyle]} />
    </Pressable>
  );
});

export const BottomNavigation = memo(function BottomNavigation({
  activeTab,
  onTabChange,
}: {
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]}>
      <View style={styles.container}>
        {TABS.map((tab) => (
          <TabItem
            key={tab.name}
            tab={tab}
            active={activeTab === tab.name}
            onPress={() => onTabChange(tab.name)}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Brand.white,
    borderTopWidth: 1,
    borderTopColor: Brand.borderLight,
    ...Platform.select({
      ios: {
        shadowColor: '#0A1628',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: { elevation: 16 },
    }),
  },
  container: {
    flexDirection: 'row',
    paddingTop: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    minHeight: 48,
  },
  iconWrap: {
    width: 44,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: Brand.primarySoft,
  },
  tabIcon: {
    fontSize: 22,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.primary,
    marginTop: 3,
  },
});
