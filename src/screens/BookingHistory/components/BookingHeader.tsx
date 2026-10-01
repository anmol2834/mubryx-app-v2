import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';

function CalendarIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M8 2v4M16 2v4M3 10h18" />
      <Path d="M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <Path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" strokeWidth="2.5" />
    </Svg>
  );
}

export const BookingHeader = memo(function BookingHeader() {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerTopRow}>
        <View>
          <Text style={styles.headerTitle}>My Bookings & Orders</Text>
          <Text style={styles.headerSubtitle}>Track, manage & rebook home services</Text>
        </View>
        <View style={styles.headerIconBadge}>
          <CalendarIcon />
        </View>
      </View>
    </View>
  );
});
