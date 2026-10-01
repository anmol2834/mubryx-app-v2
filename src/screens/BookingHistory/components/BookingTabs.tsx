import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../bookingHistory.styles';

export type TabKey = 'completed' | 'upcoming';

interface Props {
  active: TabKey;
  completedCount: number;
  upcomingCount: number;
  onChange: (tab: TabKey) => void;
}

export const BookingTabs = memo(function BookingTabs({
  active,
  completedCount,
  upcomingCount,
  onChange,
}: Props) {
  return (
    <View style={styles.tabsContainer}>
      <View style={styles.tabsTrack}>
        <Pressable
          style={[styles.tabItem, active === 'upcoming' && styles.tabItemActive]}
          onPress={() => onChange('upcoming')}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === 'upcoming' }}>
          <Text style={[styles.tabLabel, active === 'upcoming' && styles.tabLabelActive]}>
            Upcoming / In Progress
          </Text>
          {upcomingCount > 0 && (
            <View style={[styles.tabBadge, active === 'upcoming' ? styles.tabBadgeActive : styles.tabBadgeInactive]}>
              <Text style={styles.tabBadgeText}>{upcomingCount}</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          style={[styles.tabItem, active === 'completed' && styles.tabItemActive]}
          onPress={() => onChange('completed')}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === 'completed' }}>
          <Text style={[styles.tabLabel, active === 'completed' && styles.tabLabelActive]}>
            Completed
          </Text>
          {completedCount > 0 && (
            <View style={[styles.tabBadge, active === 'completed' ? styles.tabBadgeActive : styles.tabBadgeInactive]}>
              <Text style={styles.tabBadgeText}>{completedCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
});
