import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { $variables, styles } from '../../Track/track.styles';
import type { ActiveBooking } from '../../Profile/constants';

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

function ShieldIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </Svg>
  );
}

const STAGE_CONFIG: Record<
  string,
  { label: string; highlight: string; bg: string; text: string; dot: string }
> = {
  confirmed: {
    label: 'Booking Confirmed',
    highlight: 'Technician Matching in Progress',
    bg: $variables.statusPendingBg,
    text: $variables.statusPending,
    dot: $variables.statusPending,
  },
  assigned: {
    label: 'Engineer Assigned',
    highlight: 'Technician Preparing for Visit',
    bg: $variables.statusAssignedBg,
    text: $variables.statusAssigned,
    dot: $variables.statusAssigned,
  },
  journey: {
    label: 'On the Way',
    highlight: 'Technician is En Route',
    bg: $variables.statusEnRouteBg,
    text: $variables.statusEnRoute,
    dot: $variables.statusEnRoute,
  },
  nearby: {
    label: 'Arriving Shortly',
    highlight: 'Technician is Nearby (5 mins away)',
    bg: $variables.statusEnRouteBg,
    text: $variables.statusEnRoute,
    dot: $variables.statusEnRoute,
  },
  arrived: {
    label: 'Technician Arrived',
    highlight: 'Technician Reached Your Doorstep',
    bg: '#ECFDF5',
    text: '#059669',
    dot: '#059669',
  },
  started: {
    label: 'Service In Progress',
    highlight: 'Job Started • Under Repair',
    bg: '#FAF5FF',
    text: '#7C3AED',
    dot: '#7C3AED',
  },
  completed: {
    label: 'Service Completed',
    highlight: 'Job Successfully Completed',
    bg: $variables.statusCompletedBg,
    text: $variables.statusCompleted,
    dot: $variables.statusCompleted,
  },
};

interface Props {
  booking: ActiveBooking;
}

export const BookingStatusCard = memo(function BookingStatusCard({ booking }: Props) {
  const stageCfg =
    STAGE_CONFIG[booking.currentStage] || STAGE_CONFIG.confirmed;

  const imageSource = getCategoryAssetSource(
    (booking as any).serviceImage || (booking as any).categoryImage,
    (booking as any).categorySlug,
    booking.serviceName || booking.applianceName
  );

  const otpCode = booking.otp || (booking as any).happyCode;

  return (
    <View style={styles.heroCard}>
      {/* Top Status Badge + Estimated Slot */}
      <View style={styles.heroStatusRow}>
        <View style={[styles.statusBadge, { backgroundColor: stageCfg.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: stageCfg.dot }]} />
          <Text style={[styles.statusBadgeText, { color: stageCfg.text }]}>
            {stageCfg.label}
          </Text>
        </View>

        {booking.eta ? (
          <View style={localStyles.etaPill}>
            <Text style={localStyles.etaPillText}>ETA: {booking.eta}</Text>
          </View>
        ) : null}
      </View>

      {/* Main Delivery Headline */}
      <Text style={styles.heroArrivalHighlight}>{stageCfg.highlight}</Text>
      <Text style={styles.heroSubtitle}>
        Scheduled for {booking.scheduledDate} • {booking.scheduledTime}
      </Text>

      {/* OTP Delivery Verification Banner (Amazon Delivery PIN style) */}
      {otpCode && booking.currentStage !== 'completed' ? (
        <View style={localStyles.otpBanner}>
          <View style={localStyles.otpLeft}>
            <ShieldIcon />
            <Text style={localStyles.otpLabel}>
              {booking.currentStage === 'started' ? 'Completion Happy Code:' : 'Service Start OTP:'}
            </Text>
          </View>
          <View style={localStyles.otpBadge}>
            <Text style={localStyles.otpValue}>{otpCode}</Text>
          </View>
        </View>
      ) : null}

      {/* Product & Service Info Row */}
      <View style={styles.heroProductRow}>
        <ExpoImage
          source={imageSource}
          style={styles.heroProductImage}
          contentFit="cover"
          priority="high"
          cachePolicy="memory-disk"
          transition={0}
        />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.heroProductTitle} numberOfLines={2}>
            {booking.serviceName}
          </Text>
          <Text style={styles.heroProductSub}>
            {booking.applianceName || 'Home Appliance Service'}
          </Text>
        </View>
      </View>

      {/* Slot & Schedule meta row */}
      <View style={localStyles.metaRow}>
        <View style={localStyles.metaItem}>
          <CalIcon />
          <Text style={localStyles.metaText}>{booking.scheduledDate}</Text>
        </View>
        <View style={localStyles.metaDot} />
        <View style={localStyles.metaItem}>
          <ClockIcon />
          <Text style={localStyles.metaText}>{booking.scheduledTime}</Text>
        </View>
      </View>
    </View>
  );
});

const localStyles = StyleSheet.create({
  etaPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: $variables.radius.xs,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  etaPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primaryDark,
  },
  otpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: $variables.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  otpLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  otpLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  otpBadge: {
    backgroundColor: $variables.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: $variables.radius.sm,
    borderWidth: 1,
    borderColor: $variables.primaryLight,
  },
  otpValue: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.primaryDark,
    letterSpacing: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: $variables.textSubtle,
    fontWeight: '500',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: $variables.borderMedium,
  },
});
