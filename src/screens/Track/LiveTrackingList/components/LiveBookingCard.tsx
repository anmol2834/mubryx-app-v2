import { memo, useCallback } from 'react';
import {
  Linking,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { $variables, styles } from '../../track.styles';
import type { ActiveBooking } from '../../types';

function StarIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth={1.5}>
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function PhoneIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6.29 6.29l1.95-1.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.02z" />
    </Svg>
  );
}

function NavigationArrow() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="3 11 22 2 13 21 11 13 3 11" />
    </Svg>
  );
}

function CalClockIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSubtle} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 3" />
    </Svg>
  );
}

interface StatusConfig {
  label: string;
  bg: string;
  text: string;
  dot: string;
  progressPercent: string;
  stageName: string;
}

function getStatusConfig(booking: ActiveBooking): StatusConfig {
  const status = (booking.statusRaw || '').toUpperCase();
  const stage = booking.currentStage;

  if (status.includes('CANCEL')) {
    return {
      label: 'Cancelled',
      bg: $variables.statusCancelledBg,
      text: $variables.statusCancelled,
      dot: $variables.statusCancelled,
      progressPercent: '0%',
      stageName: 'Cancelled',
    };
  }

  if (status.includes('COMPLET') || stage === 'completed') {
    return {
      label: 'Service Completed',
      bg: $variables.statusCompletedBg,
      text: $variables.statusCompleted,
      dot: $variables.statusCompleted,
      progressPercent: '100%',
      stageName: 'Completed',
    };
  }

  if (stage === 'journey' || status.includes('ON_THE_WAY') || status.includes('EN_ROUTE')) {
    return {
      label: 'Pro En Route',
      bg: $variables.statusEnRouteBg,
      text: $variables.statusEnRoute,
      dot: $variables.statusEnRoute,
      progressPercent: '65%',
      stageName: 'On The Way',
    };
  }

  if (stage === 'nearby' || stage === 'arrived' || status.includes('ARRIVED')) {
    return {
      label: 'Pro Arrived',
      bg: $variables.statusEnRouteBg,
      text: $variables.statusEnRoute,
      dot: $variables.statusEnRoute,
      progressPercent: '75%',
      stageName: 'Arrived at Location',
    };
  }

  if (stage === 'started' || status.includes('STARTED') || status.includes('IN_PROGRESS')) {
    return {
      label: 'Service In Progress',
      bg: '#FAF5FF',
      text: '#7C3AED',
      dot: '#7C3AED',
      progressPercent: '85%',
      stageName: 'Under Repair',
    };
  }

  if (stage === 'assigned' || status.includes('ASSIGNED')) {
    return {
      label: 'Engineer Assigned',
      bg: $variables.statusAssignedBg,
      text: $variables.statusAssigned,
      dot: $variables.statusAssigned,
      progressPercent: '40%',
      stageName: 'Assigned',
    };
  }

  return {
    label: 'Booking Confirmed',
    bg: $variables.statusPendingBg,
    text: $variables.statusPending,
    dot: $variables.statusPending,
    progressPercent: '20%',
    stageName: 'Confirmed',
  };
}

interface Props {
  booking: ActiveBooking;
  rank?: number;
  onPress: (bookingId: string) => void;
}

export const LiveBookingCard = memo(function LiveBookingCard({
  booking,
  onPress,
}: Props) {
  const statusCfg = getStatusConfig(booking);
  const handlePress = useCallback(() => onPress(booking.id), [booking.id, onPress]);

  const displayBookingId =
    booking.bookingNumber?.replace(/^#*/, '#') ||
    `#MBX${String(booking.id).slice(-6).toUpperCase()}`;

  const imageSource = getCategoryAssetSource(
    booking.serviceImage || booking.categoryImage,
    booking.categorySlug,
    booking.serviceName || booking.applianceName,
  );

  const handleCall = useCallback(() => {
    const phone = booking.engineer?.phone || '+918000000000';
    Linking.openURL(`tel:${phone}`).catch(() => {});
  }, [booking.engineer]);

  return (
    <Pressable
      style={({ pressed }) => [styles.trackCard, pressed && { opacity: 0.97 }]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Track booking ${displayBookingId}`}>
      {/* Header Row: Status badge + Scheduled slot / Booking ID */}
      <View style={styles.trackCardHeader}>
        <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: statusCfg.dot }]} />
          <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>
            {statusCfg.label}
          </Text>
        </View>
        <Text style={styles.bookingIdBadge}>{displayBookingId}</Text>
      </View>

      {/* Main Body */}
      <View style={styles.trackCardBody}>
        <View style={styles.thumbnailWrapper}>
          <ExpoImage
            source={imageSource}
            style={styles.thumbnailImage}
            contentFit="cover"
            priority="high"
            cachePolicy="memory-disk"
            transition={0}
          />
        </View>

        <View style={styles.bodyDetails}>
          <Text style={styles.serviceTitle} numberOfLines={2}>
            {booking.serviceName || 'Home Appliance Service'}
          </Text>

          <View style={styles.categoryRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>
                {booking.categoryName || 'Appliance Care'}
              </Text>
            </View>
          </View>

          <View style={styles.slotRow}>
            <CalClockIcon />
            <Text style={styles.slotText}>
              {booking.scheduledDate} • {booking.scheduledTime}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.amountText}>₹{booking.price || '499'}</Text>
          </View>
        </View>
      </View>

      {/* Amazon-style Progress Tracker Bar on Card */}
      <View style={styles.miniProgressContainer}>
        <View style={styles.miniProgressBarTrack}>
          <View
            style={[
              styles.miniProgressBarFill,
              {
                width: statusCfg.progressPercent as any,
                backgroundColor: statusCfg.dot,
              },
            ]}
          />
        </View>
        <View style={styles.miniProgressLabelsRow}>
          <Text style={[styles.miniProgressLabel, styles.miniProgressLabelActive]}>
            Confirmed
          </Text>
          <Text style={[styles.miniProgressLabel, statusCfg.progressPercent !== '20%' && styles.miniProgressLabelActive]}>
            Assigned
          </Text>
          <Text style={[styles.miniProgressLabel, ['65%', '75%', '85%', '100%'].includes(statusCfg.progressPercent) && styles.miniProgressLabelActive]}>
            On Way
          </Text>
          <Text style={[styles.miniProgressLabel, statusCfg.progressPercent === '100%' && styles.miniProgressLabelActive]}>
            Completed
          </Text>
        </View>
      </View>

      {/* Pro Assigned or Searching Meta Row */}
      <View style={styles.engineerMetaRow}>
        <View style={styles.engineerLeft}>
          <View style={styles.engineerAvatar}>
            <Text style={styles.engineerAvatarText}>
              {booking.engineer?.name ? booking.engineer.name.charAt(0).toUpperCase() : '?'}
            </Text>
          </View>
          <View>
            <Text style={styles.engineerName} numberOfLines={1}>
              {booking.engineer?.name ? booking.engineer.name : 'Finding certified engineer...'}
            </Text>
          </View>
        </View>

        {booking.engineer?.rating ? (
          <View style={styles.engineerRatingWrap}>
            <StarIcon />
            <Text style={styles.engineerRatingText}>{booking.engineer.rating}</Text>
          </View>
        ) : null}
      </View>

      {/* Action Buttons Row */}
      <View style={styles.cardActionsRow}>
        {booking.engineer?.phone && statusCfg.progressPercent !== '100%' ? (
          <Pressable
            style={styles.btnActionSecondary}
            onPress={handleCall}
            accessibilityRole="button"
            accessibilityLabel="Call technician">
            <PhoneIcon />
            <Text style={styles.btnActionSecondaryText}>Call Pro</Text>
          </Pressable>
        ) : null}

        <Pressable
          style={styles.btnActionPrimary}
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel="Track live status">
          <NavigationArrow />
          <Text style={styles.btnActionPrimaryText}>Track Live Status</Text>
        </Pressable>
      </View>
    </Pressable>
  );
});
