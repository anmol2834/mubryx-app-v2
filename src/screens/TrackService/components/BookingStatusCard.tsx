import { memo, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Clipboard,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { useCompulsoryReviewStore } from '@/store/compulsoryReviewStore';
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

function ShieldIcon({ color = $variables.primaryDark }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </Svg>
  );
}

function CheckShieldIcon({ color = '#059669' }: { color?: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <Path d="M9 12l2 2 4-4" />
    </Svg>
  );
}

function CopyIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <Path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </Svg>
  );
}

function CheckIcon({ color = '#059669' }: { color?: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 6L9 17l-5-5" />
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

  // Real-time synchronization with CompulsoryReviewStore for instant Happy Code display
  const revealedHappyCode = useCompulsoryReviewStore((s) => s.revealedHappyCode);
  const pendingBooking = useCompulsoryReviewStore((s) => s.pendingBooking);

  const isMatchingStoreBooking =
    pendingBooking &&
    (pendingBooking.bookingId === booking.id ||
      pendingBooking.bookingId === booking.bookingId ||
      pendingBooking.bookingNumber === booking.bookingNumber);

  // Explicit distinct resolution: Start OTP vs Completion Happy Code
  const startOtp =
    booking.otp ||
    (booking as any)?.serviceStartOtp ||
    (booking as any)?.startOtp ||
    null;

  const hasReviewed = Boolean(
    (booking as any)?.review ||
    (booking as any)?.isReviewed ||
    (isMatchingStoreBooking && revealedHappyCode) ||
    booking.currentStage === 'completed'
  );

  const effectiveHappyCode =
    booking.happyCode ||
    revealedHappyCode ||
    (booking as any)?.review?.happyCode ||
    null;

  const [copiedOtp, setCopiedOtp] = useState(false);
  const [copiedHappy, setCopiedHappy] = useState(false);

  const handleCopyOtp = useCallback(() => {
    if (startOtp) {
      Clipboard.setString(String(startOtp));
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    }
  }, [startOtp]);

  const handleCopyHappyCode = useCallback(() => {
    if (effectiveHappyCode) {
      Clipboard.setString(String(effectiveHappyCode));
      setCopiedHappy(true);
      setTimeout(() => setCopiedHappy(false), 2000);
    }
  }, [effectiveHappyCode]);

  const isStarted = booking.currentStage === 'started';
  const isCompleted = booking.currentStage === 'completed';
  const isArrived = booking.currentStage === 'arrived';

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

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* 1. SERVICE START OTP BANNER                                             */}
      {/* Visible in all stages before service starts (confirmed, assigned,       */}
      {/* journey, nearby, arrived)                                               */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      {!isStarted && !isCompleted && startOtp ? (
        <View style={[localStyles.codeCard, isArrived && localStyles.codeCardArrived]}>
          <View style={localStyles.codeCardHeader}>
            <View style={localStyles.codeCardHeaderLeft}>
              <View style={[localStyles.iconBubble, isArrived && localStyles.iconBubbleArrived]}>
                <ShieldIcon color={isArrived ? '#059669' : $variables.primaryDark} />
              </View>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={localStyles.codeTitle}>Service Start OTP</Text>
                  {isArrived && (
                    <View style={localStyles.actionBadge}>
                      <Text style={localStyles.actionBadgeText}>Technician Arrived</Text>
                    </View>
                  )}
                </View>
                <Text style={localStyles.codeSubtitle}>
                  {isArrived
                    ? 'Share this 4-digit code with technician to begin work'
                    : 'Share with technician when they arrive at your door'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={localStyles.copyButton}
              onPress={handleCopyOtp}
              activeOpacity={0.7}
              accessibilityLabel="Copy Start OTP">
              {copiedOtp ? (
                <>
                  <CheckIcon color="#059669" />
                  <Text style={[localStyles.copyButtonText, { color: '#059669' }]}>Copied</Text>
                </>
              ) : (
                <>
                  <CopyIcon color={$variables.primaryDark} />
                  <Text style={localStyles.copyButtonText}>Copy</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={localStyles.digitsRow}>
            {String(startOtp)
              .split('')
              .map((digit, idx) => (
                <View key={`otp-${idx}`} style={localStyles.digitBox}>
                  <Text style={localStyles.digitText}>{digit}</Text>
                </View>
              ))}
          </View>
        </View>
      ) : null}

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* 2. COMPLETION HAPPY CODE BANNER                                         */}
      {/* Visible when service is underway (started) or completed                 */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      {(isStarted || isCompleted) ? (
        <View style={[localStyles.codeCard, localStyles.codeCardHappy, isCompleted && { borderColor: '#86EFAC', backgroundColor: '#F0FDF4' }]}>
          <View style={localStyles.codeCardHeader}>
            <View style={localStyles.codeCardHeaderLeft}>
              <View style={[localStyles.iconBubble, localStyles.iconBubbleHappy, isCompleted && { backgroundColor: '#DCFCE7' }]}>
                <CheckShieldIcon color={isCompleted ? '#16A34A' : '#7C3AED'} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[localStyles.codeTitle, { color: isCompleted ? '#166534' : '#5B21B6' }]}>
                    Completion Happy Code
                  </Text>
                  <View style={[localStyles.workBadge, isCompleted && { backgroundColor: '#BBF7D0' }]}>
                    <Text style={[localStyles.workBadgeText, isCompleted && { color: '#166534' }]}>
                      {isCompleted ? '✓ Completed' : 'In Progress'}
                    </Text>
                  </View>
                </View>
                <Text style={localStyles.codeSubtitle}>
                  {isCompleted
                    ? 'Verified service completion code'
                    : 'Share with technician only after service is completed to your satisfaction'}
                </Text>
              </View>
            </View>

            {effectiveHappyCode && (
              <TouchableOpacity
                style={[localStyles.copyButton, localStyles.copyButtonHappy, isCompleted && { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' }]}
                onPress={handleCopyHappyCode}
                activeOpacity={0.7}
                accessibilityLabel="Copy Happy Code">
                {copiedHappy ? (
                  <>
                    <CheckIcon color="#059669" />
                    <Text style={[localStyles.copyButtonText, { color: '#059669' }]}>Copied</Text>
                  </>
                ) : (
                  <>
                    <CopyIcon color={isCompleted ? '#16A34A' : '#7C3AED'} />
                    <Text style={[localStyles.copyButtonText, { color: isCompleted ? '#16A34A' : '#7C3AED' }]}>Copy</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {effectiveHappyCode ? (
            <View style={localStyles.digitsRow}>
              {String(effectiveHappyCode)
                .split('')
                .map((digit, idx) => (
                  <View key={`happy-${idx}`} style={[localStyles.digitBox, localStyles.digitBoxHappy, isCompleted && { backgroundColor: '#FFFFFF', borderColor: '#86EFAC' }]}>
                    <Text style={[localStyles.digitText, localStyles.digitTextHappy, isCompleted && { color: '#166534' }]}>{digit}</Text>
                  </View>
                ))}
            </View>
          ) : ((booking as any)?.reviewRequested || (pendingBooking && isMatchingStoreBooking)) ? (
            <TouchableOpacity
              style={localStyles.rateNowButton}
              activeOpacity={0.85}
              onPress={() => {
                useCompulsoryReviewStore.getState().openModal({
                  bookingId: booking.id || booking.bookingId,
                  bookingNumber: booking.bookingNumber,
                  serviceTitle: booking.serviceName || booking.applianceName || 'Service Request',
                  technicianName: booking.engineer?.name || 'Your Technician',
                  technicianPhoto: booking.engineer?.photo || null,
                });
              }}>
              <Text style={localStyles.rateNowButtonTitle}>⭐ Service Ended • Tap to Rate & Reveal Happy Code</Text>
              <Text style={localStyles.rateNowButtonSubtitle}>
                Technician has finished the service. Rate your experience to unlock your 4-digit Happy Code.
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={localStyles.pendingHappyBox}>
              <Text style={localStyles.pendingHappyText}>
                ⏳ Service is in progress. When your technician ends the service, review your experience to receive your 4-digit Happy Code.
              </Text>
            </View>
          )}

          {/* Historical Reference to Verified Start OTP */}
          {startOtp && (
            <View style={localStyles.verifiedOtpTag}>
              <CheckIcon color="#059669" />
              <Text style={localStyles.verifiedOtpText}>
                Service Start OTP: {startOtp} (Verified by Technician)
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* 3. COMPLETED SERVICE SUMMARY                                            */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      {isCompleted && effectiveHappyCode ? (
        <View style={localStyles.completedBanner}>
          <CheckShieldIcon color="#059669" />
          <Text style={localStyles.completedBannerText}>
            Service completed with Happy Code: {effectiveHappyCode}
          </Text>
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
    borderColor: '#BFDBFE',
    borderWidth: 1,
  },
  etaPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primaryDark,
  },

  // ── Code Card Styling (High Trust, Modern Uber/Amazon Style) ────────────────
  codeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  codeCardArrived: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  codeCardHappy: {
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
  },
  codeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  codeCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  iconBubbleArrived: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  iconBubbleHappy: {
    backgroundColor: '#F3E8FF',
    borderColor: '#D8B4FE',
  },
  codeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  codeSubtitle: {
    fontSize: 11,
    color: $variables.textSubtle,
    marginTop: 1,
    lineHeight: 14,
  },
  actionBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  actionBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803D',
  },
  workBadge: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D8B4FE',
  },
  workBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#7C3AED',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  copyButtonHappy: {
    borderColor: '#D8B4FE',
  },
  copyButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.primaryDark,
  },

  // ── Digits Row Styling ──────────────────────────────────────────────────────
  digitsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 2,
    paddingVertical: 2,
  },
  digitBox: {
    width: 44,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  digitBoxHappy: {
    backgroundColor: '#FFFFFF',
    borderColor: '#C084FC',
  },
  digitText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  digitTextHappy: {
    color: '#6D28D9',
  },

  // ── Interactive Rate Now Button ──────────────────────────────────────────
  rateNowButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 6,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  rateNowButtonTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  rateNowButtonSubtitle: {
    fontSize: 11,
    color: '#EDE9FE',
    lineHeight: 15,
  },

  // ── Pending Happy Code Box ──────────────────────────────────────────────────
  pendingHappyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginTop: 4,
  },
  pendingHappyText: {
    fontSize: 11.5,
    color: '#6B21A8',
    lineHeight: 16,
  },

  // ── Verified OTP Tag ────────────────────────────────────────────────────────
  verifiedOtpTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3E8FF',
  },
  verifiedOtpText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#059669',
  },

  // ── Completed Banner ────────────────────────────────────────────────────────
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginTop: 12,
  },
  completedBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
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
