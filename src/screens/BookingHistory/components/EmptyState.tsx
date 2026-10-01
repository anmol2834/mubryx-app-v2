import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';

function EmptySearchIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="11" cy="11" r="8" />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" />
      <Line x1="8" y1="11" x2="14" y2="11" />
    </Svg>
  );
}

function EmptyBoxIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <Polyline points="3.27 6.96 12 12.01 20.73 6.96" stroke={$variables.textMuted} strokeWidth="1.5" />
      <Line x1="12" y1="22.08" x2="12" y2="12" stroke={$variables.textMuted} strokeWidth="1.5" />
    </Svg>
  );
}

function EmptyCalendarIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="3" y="4" width="18" height="18" rx="2" />
      <Line x1="16" y1="2" x2="16" y2="6" />
      <Line x1="8" y1="2" x2="8" y2="6" />
      <Line x1="3" y1="10" x2="21" y2="10" />
      <Circle cx="12" cy="15" r="2" />
    </Svg>
  );
}

import { Polyline } from 'react-native-svg';

interface Props {
  type: 'completed' | 'upcoming' | 'search';
  onRetry?: () => void;
}

const MESSAGES = {
  completed: {
    title: 'No Completed Bookings Yet',
    sub: 'You have not completed any service appointments yet. All your fulfilled orders will show here with invoices.',
    btnLabel: 'Book a Service',
  },
  upcoming: {
    title: 'No Active or Upcoming Bookings',
    sub: 'Looking for a home appliance repair or cleaning? Book an appointment and track your technician in real time.',
    btnLabel: 'Explore Services',
  },
  search: {
    title: 'No Matching Orders Found',
    sub: 'We could not find any bookings matching your search query. Please check your keywords or booking ID.',
    btnLabel: 'Clear Search',
  },
};

export const EmptyState = memo(function EmptyState({ type, onRetry }: Props) {
  const router = useRouter();
  const msg = MESSAGES[type];

  const handleAction = () => {
    if (type === 'search' && onRetry) {
      onRetry();
    } else {
      router.push({ pathname: '/', params: { tab: 'home' } });
    }
  };

  return (
    <View style={styles.stateContainer}>
      <View style={styles.stateIconWrap}>
        {type === 'search' ? (
          <EmptySearchIcon />
        ) : type === 'upcoming' ? (
          <EmptyCalendarIcon />
        ) : (
          <EmptyBoxIcon />
        )}
      </View>

      <Text style={styles.stateTitle}>{msg.title}</Text>
      <Text style={styles.stateSubtitle}>{msg.sub}</Text>

      <Pressable
        style={styles.stateBtnPrimary}
        onPress={handleAction}
        accessibilityRole="button"
        accessibilityLabel={msg.btnLabel}>
        <Text style={styles.stateBtnPrimaryText}>{msg.btnLabel}</Text>
      </Pressable>
    </View>
  );
});
