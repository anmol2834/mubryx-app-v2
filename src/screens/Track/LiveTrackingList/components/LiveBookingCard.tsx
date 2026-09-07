import React, { memo, useCallback } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Brand, Radius, Shadow, Spacing } from '@/constants/brand';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import type { ActiveBooking } from '../../types';

// ─── Icons ────────────────────────────────────────────────────────────────────

function VerifiedBadge() {
  return (
    <Svg width={15} height={15} viewBox="0 0 16 16" fill="none">
      <Circle cx="8" cy="8" r="8" fill="#2563EB" />
      <Path
        d="M5 8.2L6.9 10.1L11.2 5.8"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="#EAB308">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function DefaultPersonIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
        stroke="#94A3B8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="7" r="4" stroke="#94A3B8" strokeWidth="2" />
    </Svg>
  );
}

function TrackPinIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="9" r="2.5" stroke="#FFFFFF" strokeWidth="2.2" />
    </Svg>
  );
}

function ChevronRightIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Status Configuration ─────────────────────────────────────────────────────

interface StatusConfig {
  label: string;
  bg: string;
  text: string;
  dot: string;
  isLive: boolean;
}

function getStatusConfig(booking: ActiveBooking): StatusConfig {
  const status = (booking.statusRaw || '').toUpperCase();
  const stage = booking.currentStage;

  if (status === 'CANCELLED' || status.includes('CANCEL')) {
    return {
      label: 'Service Cancelled',
      bg: '#FEF2F2',
      text: '#DC2626',
      dot: '#EF4444',
      isLive: false,
    };
  }

  if (status === 'COMPLETED' || stage === 'completed') {
    return {
      label: 'Service Completed',
      bg: '#ECFDF5',
      text: '#16A34A',
      dot: '#22C55E',
      isLive: false,
    };
  }

  if (
    stage === 'journey' ||
    status === 'TECHNICIAN_ON_THE_WAY' ||
    status === 'EN_ROUTE'
  ) {
    return {
      label: 'Technician On The Way',
      bg: '#DCFCE7',
      text: '#15803D',
      dot: '#22C55E',
      isLive: true,
    };
  }

  if (
    stage === 'nearby' ||
    stage === 'arrived' ||
    status === 'TECHNICIAN_ARRIVED'
  ) {
    return {
      label: 'Technician Arrived',
      bg: '#DCFCE7',
      text: '#15803D',
      dot: '#22C55E',
      isLive: true,
    };
  }

  if (
    stage === 'started' ||
    status === 'SERVICE_STARTED' ||
    status === 'IN_PROGRESS'
  ) {
    return {
      label: 'Service In Progress',
      bg: '#DCFCE7',
      text: '#15803D',
      dot: '#22C55E',
      isLive: true,
    };
  }

  if (stage === 'assigned' || status === 'TECHNICIAN_ASSIGNED') {
    return {
      label: 'Technician Assigned',
      bg: '#EFF6FF',
      text: '#2563EB',
      dot: '#3B82F6',
      isLive: true,
    };
  }

  if (
    status === 'TECHNICIAN_SEARCHING' ||
    status === 'PENDING_MATCHING' ||
    !booking.engineer
  ) {
    return {
      label: 'Finding Technician',
      bg: '#EFF6FF',
      text: '#2563EB',
      dot: '#3B82F6',
      isLive: false,
    };
  }

  return {
    label: 'Upcoming Service',
    bg: '#F5F3FF',
    text: '#7C3AED',
    dot: '#8B5CF6',
    isLive: false,
  };
}

// ─── Component Props ──────────────────────────────────────────────────────────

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
  const handlePress = useCallback(
    () => onPress(booking.id),
    [booking.id, onPress],
  );

  const displayBookingId =
    booking.bookingNumber?.replace(/^#*/, '#') ||
    `#MBX${String(booking.id).slice(-6).toUpperCase()}`;

  // Image resolution logic for service / category image
  const imageSource = getCategoryAssetSource(
    booking.serviceImage || booking.categoryImage,
    booking.categorySlug,
    booking.serviceName || booking.applianceName,
  );

  const engineerPhoto =
    booking.engineer?.photo || booking.engineer?.profilePhoto;

  const isCancelled =
    (booking.statusRaw || '').toUpperCase().includes('CANCEL') ||
    statusCfg.label === 'Service Cancelled';

  const isCompleted =
    (booking.statusRaw || '').toUpperCase().includes('COMPLET') ||
    booking.currentStage === 'completed';

  return (
    <View style={s.cardWrapper}>
      <Pressable
        style={({ pressed }) => [s.card, pressed && s.cardPressed]}
        onPress={handlePress}
        android_ripple={{ color: '#F1F5F9', borderless: false }}>
        {/* ─── Top Row: Status Pill (Left) + Scheduled Date & Time (Right) ─── */}
        <View style={s.headerRow}>
          {/* Status Pill with colored dot */}
          <View style={[s.statusPill, { backgroundColor: statusCfg.bg }]}>
            <View style={[s.statusDot, { backgroundColor: statusCfg.dot }]} />
            <Text style={[s.statusText, { color: statusCfg.text }]}>
              {statusCfg.label}
            </Text>
          </View>

          {/* Scheduled Date & Time */}
          <View style={s.scheduleContainer}>
            <Text style={s.scheduleDate} numberOfLines={1}>
              {booking.scheduledDate}
            </Text>
            <Text style={s.scheduleTime} numberOfLines={1}>
              {booking.scheduledTime}
            </Text>
          </View>
        </View>

        {/* ─── Main Content Row: Appliance Image + Details ─── */}
        <View style={s.contentRow}>
          {/* Appliance / Service Image Box */}
          <View style={s.imageBox}>
            <Image
              source={imageSource}
              style={s.applianceImage}
              resizeMode="cover"
            />
          </View>

          {/* Details Column */}
          <View style={s.detailsCol}>
            <Text style={s.serviceTitle} numberOfLines={2}>
              {booking.serviceName}
            </Text>
            <Text style={s.bookingIdText}>
              Booking ID: {displayBookingId}
            </Text>

            {/* Technician / Assignment Block */}
            <View style={s.assignmentRow}>
              {booking.engineer?.name ? (
                <>
                  {/* Technician Avatar Photo or Initials */}
                  <View style={s.techAvatarWrapper}>
                    {engineerPhoto &&
                    /^(http|https|data):/i.test(engineerPhoto) ? (
                      <Image
                        source={{ uri: engineerPhoto }}
                        style={s.techAvatarImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={s.techAvatarFallback}>
                        <Text style={s.techAvatarInitials}>
                          {booking.engineer.avatarInitials ||
                            booking.engineer.name.slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Technician Info */}
                  <View style={s.techInfoCol}>
                    <View style={s.techNameRow}>
                      <Text style={s.techName} numberOfLines={1}>
                        {booking.engineer.name}
                      </Text>
                      <VerifiedBadge />
                    </View>
                    <View style={s.ratingRow}>
                      <StarIcon />
                      <Text style={s.ratingText}>
                        {booking.engineer.rating || '4.8'}
                      </Text>
                      <Text style={s.jobsCountText}>
                        ({booking.engineer.completedJobs || '320'} jobs)
                      </Text>
                    </View>
                  </View>
                </>
              ) : isCancelled ? (
                <>
                  <View style={s.placeholderAvatar}>
                    <DefaultPersonIcon />
                  </View>
                  <View style={s.assigningTextCol}>
                    <Text style={s.cancelledHeading}>Cancelled by you</Text>
                    <Text style={s.assigningSubText}>
                      on {booking.scheduledDate}
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={s.placeholderAvatar}>
                    <DefaultPersonIcon />
                  </View>
                  <View style={s.assigningTextCol}>
                    <Text style={s.assigningHeading}>
                      Assigning a technician...
                    </Text>
                    <Text style={s.assigningSubText}>
                      We&apos;ll notify you once confirmed.
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>
        </View>

        {/* ─── Bottom Action: "Track Live >" Button ─── */}
        {/* Shown for active / trackable services (matching screenshot) */}
        {!isCancelled && !isCompleted && (
          <Pressable
            style={({ pressed }) => [
              s.trackLiveBtn,
              pressed && s.trackLiveBtnPressed,
            ]}
            onPress={handlePress}>
            <View style={s.trackLiveBtnContent}>
              <TrackPinIcon />
              <Text style={s.trackLiveText}>Track Live</Text>
              <ChevronRightIcon />
            </View>
          </Pressable>
        )}
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: 12,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    ...Shadow.card,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.995 }],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  scheduleContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    maxWidth: '50%',
  },
  scheduleDate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 2,
    textAlign: 'right',
  },
  scheduleTime: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'right',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  imageBox: {
    width: 80,
    height: 80,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  applianceImage: {
    width: '100%',
    height: '100%',
  },
  detailsCol: {
    flex: 1,
    justifyContent: 'center',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  bookingIdText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 8,
    fontWeight: '500',
  },
  assignmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  techAvatarWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  techAvatarImage: {
    width: 36,
    height: 36,
  },
  techAvatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  techAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  techInfoCol: {
    flex: 1,
    gap: 2,
  },
  techNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  techName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  jobsCountText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '400',
  },
  placeholderAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  assigningTextCol: {
    flex: 1,
  },
  assigningHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  cancelledHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  assigningSubText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  trackLiveBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  trackLiveBtnPressed: {
    backgroundColor: '#1E293B',
    opacity: 0.94,
  },
  trackLiveBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trackLiveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
