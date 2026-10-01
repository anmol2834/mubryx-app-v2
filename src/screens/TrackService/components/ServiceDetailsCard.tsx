import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { $variables, styles } from '../../Track/track.styles';
import type { ActiveBooking } from '../../Profile/constants';

function MapPinIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <Circle cx="12" cy="10" r="3" />
    </Svg>
  );
}

interface ServiceProps {
  booking: ActiveBooking;
}

export const ServiceDetailsCard = memo(function ServiceDetailsCard({ booking }: ServiceProps) {
  const address =
    (booking as any).address ||
    (booking as any).serviceAddress?.completeAddress ||
    (booking as any).location ||
    'Registered Service Address';

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Order & Service Details</Text>

      <View style={styles.detailGridRow}>
        <Text style={styles.detailGridLabel}>Service</Text>
        <Text style={styles.detailGridValue}>{booking.serviceName}</Text>
      </View>

      <View style={styles.detailGridRow}>
        <Text style={styles.detailGridLabel}>Duration</Text>
        <Text style={styles.detailGridValue}>{booking.estimatedDuration || '45-60 mins'}</Text>
      </View>

      <View style={styles.detailGridRow}>
        <Text style={styles.detailGridLabel}>Service Warranty</Text>
        <Text style={[styles.detailGridValue, { color: '#059669' }]}>
          {booking.warranty || '30 Days Mubryx Warranty'}
        </Text>
      </View>

      <View style={styles.detailGridRow}>
        <Text style={styles.detailGridLabel}>Total Amount</Text>
        <Text style={[styles.detailGridValue, { color: $variables.primaryDark, fontWeight: '800' }]}>
          ₹{booking.price || '499'}
        </Text>
      </View>

      <View style={styles.detailGridRow}>
        <Text style={styles.detailGridLabel}>Payment Status</Text>
        <Text style={styles.detailGridValue}>{booking.paymentMethod || 'Online / Cash'}</Text>
      </View>

      {/* Address row */}
      <View style={{ paddingTop: 10, marginTop: 8, borderTopWidth: 1, borderTopColor: $variables.divider }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <MapPinIcon />
          <Text style={{ fontSize: 12, fontWeight: '700', color: $variables.textPrimary }}>
            Service Location
          </Text>
        </View>
        <Text style={{ fontSize: 12, color: $variables.textSecondary, lineHeight: 18 }}>
          {address}
        </Text>
      </View>
    </View>
  );
});
