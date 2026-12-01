import { memo, useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';
import { STATUS_CONFIG, type UpcomingBooking } from '../mockData';

function CalIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSubtle} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="3" y="4" width="18" height="18" rx="2" />
      <Path d="M16 2v4M8 2v4M3 10h18" />
    </Svg>
  );
}

function ClockIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSubtle} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 3" />
    </Svg>
  );
}

function UserIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
    </Svg>
  );
}

function NavigationIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="3 11 22 2 13 21 11 13 3 11" />
    </Svg>
  );
}

interface Props {
  item: UpcomingBooking;
  onPress?: () => void;
  onViewDetails?: (item: UpcomingBooking) => void;
}

export const UpcomingCard = memo(function UpcomingCard({ item, onPress, onViewDetails }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isCancelling, setIsCancelling] = useState(false);
  const statusCfg = STATUS_CONFIG[item.status] || {
    color: $variables.primaryDark,
    bg: $variables.primaryLight,
  };

  const handleCardPress = useCallback(() => {
    if (onViewDetails) {
      onViewDetails(item);
    } else if (onPress) {
      onPress();
    }
  }, [item, onViewDetails, onPress]);

  const handleTrack = useCallback(() => {
    router.push({ pathname: '/', params: { tab: 'track', bookingId: item.id } });
  }, [item.id, router]);

  const handleCancel = useCallback(() => {
    if (isCancelling) return;
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel booking ${item.bookingId}?`,
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setIsCancelling(true);
            try {
              const res = await bookingService.cancelBooking(item.id, {
                reason: 'Customer cancelled from booking history',
              });
              if (res.ok) {
                queryClient.invalidateQueries({ queryKey: ['bookings'] });
                queryClient.invalidateQueries({ queryKey: ['booking', item.id] });
                Alert.alert(
                  'Booking Cancelled',
                  'Your service booking has been cancelled successfully.'
                );
              } else {
                Alert.alert(
                  'Cancellation Failed',
                  res.error || 'Could not cancel this booking. Please contact support.'
                );
              }
            } catch (err: any) {
              Alert.alert(
                'Cancellation Failed',
                err?.message || 'Network error while cancelling booking.'
              );
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ]
    );
  }, [isCancelling, item.bookingId, item.id, queryClient]);

  return (
    <Pressable
      style={({ pressed }) => [styles.orderCard, pressed && { opacity: 0.96 }]}
      onPress={handleCardPress}
      accessibilityRole="button"
      accessibilityLabel={`Active Booking ${item.bookingId}, ${item.service}`}>
      {/* Header Row: Status badge + Booking ID */}
      <View style={styles.cardHeader}>
        <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: statusCfg.color }]} />
          <Text style={[styles.statusBadgeText, { color: statusCfg.color }]}>
            {item.status}
          </Text>
        </View>
        <Text style={styles.bookingNumberText}>{item.bookingId}</Text>
      </View>

      {/* Main Body */}
      <View style={styles.cardBody}>
        <View style={styles.thumbnailWrapper}>
          <ExpoImage
            source={item.image}
            style={styles.thumbnailImage}
            contentFit="cover"
            priority="high"
            cachePolicy="memory-disk"
            transition={0}
          />
        </View>

        <View style={styles.bodyDetails}>
          <Text style={styles.serviceTitle} numberOfLines={2}>
            {item.service}
          </Text>

          <View style={styles.categoryBadgeRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
          </View>

          {/* Slot date & time */}
          <View style={styles.scheduleRow}>
            <CalIcon />
            <Text style={styles.scheduleText}>{item.scheduledDate}</Text>
            <ClockIcon />
            <Text style={styles.scheduleText}>{item.scheduledTime}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.totalAmountText}>{item.amount}</Text>
          </View>
        </View>
      </View>

      {/* Technician / Professional Status Row */}
      <View style={styles.cardMetaInfoRow}>
        <View style={styles.metaTechRow}>
          <UserIcon />
          <Text style={styles.metaTechText} numberOfLines={1}>
            {item.technician ? `Engineer: ${item.technician}` : 'Matching Certified Engineer...'}
          </Text>
        </View>
        {item.technician ? (
          <View style={[styles.paidBadge, { backgroundColor: '#E0F2F1' }]}>
            <Text style={[styles.paidBadgeText, { color: '#00695C' }]}>ASSIGNED</Text>
          </View>
        ) : (
          <View style={[styles.paidBadge, { backgroundColor: '#FFF3E0' }]}>
            <Text style={[styles.paidBadgeText, { color: '#E65100' }]}>PENDING</Text>
          </View>
        )}
      </View>

      {/* Action Buttons Row (Amazon/Flipkart Active Order Actions) */}
      <View style={styles.cardActions}>
        <Pressable
          style={styles.btnActionDanger}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel Booking">
          <Text style={styles.btnActionDangerText}>Cancel</Text>
        </Pressable>

        <Pressable
          style={styles.btnActionSecondary}
          onPress={handleCardPress}
          accessibilityRole="button"
          accessibilityLabel="View Booking Details">
          <Text style={styles.btnActionSecondaryText}>View Details</Text>
        </Pressable>

        <Pressable
          style={styles.btnActionPrimary}
          onPress={handleTrack}
          accessibilityRole="button"
          accessibilityLabel="Track Engineer Live">
          <NavigationIcon />
          <Text style={styles.btnActionPrimaryText}>Track Pro</Text>
        </Pressable>
      </View>
    </Pressable>
  );
});
