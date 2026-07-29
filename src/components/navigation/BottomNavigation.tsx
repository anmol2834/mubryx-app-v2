import { Brand, Radius } from '@/constants/brand';
import { memo, useCallback } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type TabName = 'home' | 'search' | 'bookings' | 'saved' | 'profile';

function TabIcon({ name, active }: { name: TabName; active: boolean }) {
  const color = active ? Brand.primary : Brand.textMuted;
  const p = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none' as const };

  switch (name) {
    case 'home':
      return active ? (
        // Filled home
        <Svg {...p}>
          <Path d="M3 12L12 3l9 9" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M5 10v9a1 1 0 0 0 1 1h4v-4h4v4h4a1 1 0 0 0 1-1v-9" fill={color} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : (
        // Outline home
        <Svg {...p}>
          <Path d="M3 12L12 3l9 9" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M5 10v9a1 1 0 0 0 1 1h4v-4h4v4h4a1 1 0 0 0 1-1v-9" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'search':
      return (
        <Svg {...p}>
          <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="1.8" fill={active ? color : 'none'} fillOpacity={active ? 0.12 : 0} />
          <Path d="M16.5 16.5L21 21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </Svg>
      );

    case 'bookings':
      return active ? (
        // Filled calendar
        <Svg {...p}>
          <Rect x="3" y="4" width="18" height="17" rx="2" fill={color} fillOpacity="0.15" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <Path d="M3 9h18" stroke={color} strokeWidth="1.8" />
          <Path d="M8 2v3M16 2v3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2z" fill={color} stroke="none" />
        </Svg>
      ) : (
        // Outline calendar
        <Svg {...p}>
          <Rect x="3" y="4" width="18" height="17" rx="2" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <Path d="M3 9h18" stroke={color} strokeWidth="1.8" />
          <Path d="M8 2v3M16 2v3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2z" fill={color} stroke="none" />
        </Svg>
      );

    case 'saved':
      return active ? (
        // Filled heart
        <Svg {...p}>
          <Path d="M12 21C12 21 3 14.5 3 8.5A5 5 0 0 1 12 6a5 5 0 0 1 9 2.5C21 14.5 12 21 12 21z" fill={color} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
        </Svg>
      ) : (
        // Outline heart
        <Svg {...p}>
          <Path d="M12 21C12 21 3 14.5 3 8.5A5 5 0 0 1 12 6a5 5 0 0 1 9 2.5C21 14.5 12 21 12 21z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
        </Svg>
      );

    case 'profile':
      return active ? (
        // Filled person
        <Svg {...p}>
          <Circle cx="12" cy="7" r="4" fill={color} stroke={color} strokeWidth="1.8" />
          <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" fill={color} fillOpacity="0.15" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </Svg>
      ) : (
        // Outline person
        <Svg {...p}>
          <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="1.8" />
          <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </Svg>
      );
  }
}

const TABS: { name: TabName; label: string }[] = [
  { name: 'home', label: 'Home' },
  { name: 'search', label: 'Search' },
  { name: 'bookings', label: 'Bookings' },
  { name: 'saved', label: 'Saved' },
  { name: 'profile', label: 'Profile' },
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

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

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
        <TabIcon name={tab.name} active={active} />
      </Animated.View>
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
    paddingTop: 6,
    paddingBottom: 2,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    minHeight: 40,
  },
  iconWrap: {
    width: 40,
    height: 32,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: Brand.primarySoft,
  },

});
