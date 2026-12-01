import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { formatPrice } from '@/utils/number';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import type { BookingResult, MatchingMetrics, MatchingStep } from '../../types';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_HEIGHT = Math.round(SCREEN_H * 0.90);

// ─── SVG Icons ───────────────────────────────────────────────────────────────

function CheckIcon({ color = Brand.white }: { color?: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20 6 9 17 4 12"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SpinnerDot({ color }: { color: string }) {
  const rot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 900, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [rot]);
  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate: spin }] }}>
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="28 56"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

function PhoneIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"
        stroke={Brand.primary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChatIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
        stroke="#00897B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrackIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke="#E65100" strokeWidth="1.8" />
      <Circle cx="12" cy="12" r="8" stroke="#E65100" strokeWidth="1.8" strokeDasharray="4 2" />
    </Svg>
  );
}

function VerifiedBadge() {
  return (
    <View style={eng.verifiedDot}>
      <Svg width={8} height={8} viewBox="0 0 24 24" fill="none">
        <Polyline
          points="20 6 9 17 4 12"
          stroke={Brand.white}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

function StarIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="#FFC107">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const StepRow = memo(function StepRow({ step }: { step: MatchingStep }) {
  const isDone = step.status === 'done';
  const isActive = step.status === 'active';

  return (
    <View style={[s.stepRow, { opacity: step.status === 'pending' ? 0.45 : 1 }]}>
      <View style={[s.stepIcon, isDone && s.stepIconDone, isActive && s.stepIconActive]}>
        {isDone && <CheckIcon />}
        {isActive && <SpinnerDot color={Brand.primary} />}
        {!isDone && !isActive && <View style={s.stepDot} />}
      </View>
      <Text style={[s.stepLabel, isDone && s.stepLabelDone, isActive && s.stepLabelActive]}>
        {step.label}
      </Text>
      {isDone && (
        <View style={s.stepDoneBadge}>
          <Text style={s.stepDoneBadgeText}>Done</Text>
        </View>
      )}
    </View>
  );
});

const ProgressBar = memo(function ProgressBar({ progress }: { progress: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
  return (
    <View style={pb.track}>
      <View style={[pb.fill, { width: `${pct}%` }]} />
    </View>
  );
});

const pb = StyleSheet.create({
  track: {
    height: 6,
    backgroundColor: Brand.borderLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Brand.primary,
    borderRadius: Radius.full,
  },
});

const MetricCard = memo(function MetricCard({
  emoji,
  label,
  value,
}: {
  emoji: string;
  label: string;
  value: string;
}) {
  return (
    <View style={mc.card}>
      <Text style={mc.emoji}>{emoji}</Text>
      <Text style={mc.value}>{value}</Text>
      <Text style={mc.label}>{label}</Text>
    </View>
  );
});

const mc = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  emoji: { fontSize: 18 },
  value: { fontSize: 14, fontWeight: '700' as const, color: Brand.textPrimary, letterSpacing: -0.2 },
  label: { ...Typography.caption, color: Brand.textMuted, textAlign: 'center' },
});

const ErrorState = memo(function ErrorState({
  message,
  onRetry,
  onCancel,
}: {
  message: string;
  onRetry: () => void;
  onCancel: () => void;
}) {
  return (
    <View style={es.wrap}>
      <Text style={es.emoji}>😕</Text>
      <Text style={es.title}>Something went wrong</Text>
      <Text style={es.message}>{message}</Text>
      <Pressable style={es.retryBtn} onPress={onRetry} android_ripple={undefined}>
        <Text style={es.retryText}>Try Again</Text>
      </Pressable>
      <Pressable onPress={onCancel} hitSlop={8}>
        <Text style={es.cancelText}>Cancel Booking</Text>
      </Pressable>
    </View>
  );
});

const es = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.xl },
  emoji: { fontSize: 40 },
  title: { ...Typography.h4, color: Brand.textPrimary, fontWeight: '700' as const },
  message: { ...Typography.small, color: Brand.textMuted, textAlign: 'center' },
  retryBtn: {
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radius.xl,
  },
  retryText: { color: Brand.white, fontWeight: '700' as const },
  cancelText: { ...Typography.smallMedium, color: Brand.textMuted },
});

const OTPCard = memo(function OTPCard({ otp }: { otp: string | number | undefined }) {
  const cleanOtp = String(otp || '3295');
  const digits = cleanOtp.slice(0, 4).split('');
  return (
    <View style={otp_s.card}>
      <View style={otp_s.left}>
        <Text style={otp_s.label}>Booking Start OTP</Text>
        <Text style={otp_s.hint}>Share this OTP with technician upon arrival</Text>
      </View>
      <View style={otp_s.digitsRow}>
        {digits.map((d, i) => (
          <View key={i} style={otp_s.digitBox}>
            <Text style={otp_s.digit}>{d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

const otp_s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.navy,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    ...Shadow.md,
  },
  left: { flex: 1, paddingRight: 6, gap: 2 },
  label: { ...Typography.bodyMedium, color: Brand.white, fontWeight: '700' as const },
  hint: { fontSize: 11, color: 'rgba(255,255,255,0.7)', lineHeight: 15 },
  digitsRow: { flexDirection: 'row', gap: 5, flexShrink: 0 },
  digitBox: {
    width: 34,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  digit: { fontSize: 18, fontWeight: '800' as const, color: Brand.white, letterSpacing: -0.5 },
});

const EngineerCard = memo(function EngineerCard({ engineer }: { engineer: any }) {
  const [imageError, setImageError] = useState(false);
  if (!engineer) {
    return (
      <View
        style={[
          eng.card,
          { paddingVertical: Spacing.base, alignItems: 'center', justifyContent: 'center' },
        ]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <ActivityIndicator size="small" color={Brand.primary} />
          <Text style={{ ...Typography.bodyMedium, color: Brand.textSecondary, fontWeight: '600' }}>
            Assigning nearest verified technician...
          </Text>
        </View>
      </View>
    );
  }

  const photoUri = engineer.photo || engineer.profilePhoto;
  const initials =
    engineer.avatarInitials || (engineer.name ? String(engineer.name).slice(0, 2).toUpperCase() : 'T');

  return (
    <View style={eng.card}>
      <View style={eng.avatarSection}>
        {photoUri && !imageError ? (
          <Image
            source={{ uri: photoUri }}
            style={eng.avatarImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={[eng.avatar, { backgroundColor: engineer.avatarColor || Brand.primary }]}>
            <Text style={eng.avatarText}>{initials}</Text>
          </View>
        )}
        {engineer.isVerified && <VerifiedBadge />}
      </View>

      <View style={eng.info}>
        <View style={eng.nameRow}>
          <Text style={eng.name}>{engineer.name || 'Technician'}</Text>
          {engineer.isTopRated && (
            <View style={eng.topBadge}>
              <Text style={eng.topBadgeText}>★ Top Rated</Text>
            </View>
          )}
        </View>
        <View style={eng.ratingRow}>
          <StarIcon />
          <Text style={eng.rating}>{String(engineer.rating || '4.9')}</Text>
          <Text style={eng.dot}>·</Text>
          <Text style={eng.exp}>{String(engineer.experience || '3+ yrs exp')}</Text>
          <Text style={eng.dot}>·</Text>
          <Text style={eng.jobs}>{engineer.completedJobs || 42} jobs</Text>
        </View>
      </View>
    </View>
  );
});

const eng = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  avatarSection: { position: 'relative', flexShrink: 0 },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  avatarText: { fontSize: 20, fontWeight: '700' as const, color: Brand.white },
  verifiedDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Brand.white,
  },
  info: { flex: 1, gap: 5 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  name: { fontSize: 16, fontWeight: '700' as const, color: Brand.textPrimary, letterSpacing: -0.2 },
  topBadge: {
    backgroundColor: '#FEFDE8',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#FFD54F',
  },
  topBadgeText: { fontSize: 9, fontWeight: '700' as const, color: '#F57F17' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { ...Typography.smallMedium, color: Brand.textPrimary, fontWeight: '700' as const },
  dot: { ...Typography.caption, color: Brand.textMuted },
  exp: { ...Typography.caption, color: Brand.textSecondary },
  jobs: { ...Typography.caption, color: Brand.textSecondary },
});

const QuickActions = memo(function QuickActions({
  onCall,
  onChat,
  onTrack,
}: {
  onCall: () => void;
  onChat: () => void;
  onTrack: () => void;
}) {
  return (
    <View style={qa.row}>
      <Pressable style={({ pressed }) => [qa.btn, pressed && qa.pressed]} onPress={onCall} android_ripple={undefined}>
        <View style={[qa.iconWrap, { backgroundColor: Brand.primarySoft }]}>
          <PhoneIcon />
        </View>
        <Text style={qa.label}>Call</Text>
      </Pressable>
      <Pressable style={({ pressed }) => [qa.btn, pressed && qa.pressed]} onPress={onChat} android_ripple={undefined}>
        <View style={[qa.iconWrap, { backgroundColor: '#E0F2F1' }]}>
          <ChatIcon />
        </View>
        <Text style={qa.label}>Chat</Text>
      </Pressable>
      <Pressable style={({ pressed }) => [qa.btn, pressed && qa.pressed]} onPress={onTrack} android_ripple={undefined}>
        <View style={[qa.iconWrap, { backgroundColor: '#FFF3E0' }]}>
          <TrackIcon />
        </View>
        <Text style={qa.label}>Track</Text>
      </Pressable>
    </View>
  );
});

const qa = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.md },
  btn: { flex: 1, alignItems: 'center', gap: 6 },
  pressed: { opacity: 0.75 },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...Typography.caption, color: Brand.textPrimary, fontWeight: '600' as const },
});

// ─── Main Unified BookingFlowModal ───────────────────────────────────────────

export interface BookingFlowModalProps {
  visible: boolean;
  activeSheet: 'finding' | 'assigned';
  matchingSteps: MatchingStep[];
  matchingProgress: number;
  matchingMetrics: MatchingMetrics;
  isCancelling: boolean;
  hasError: boolean;
  errorMessage: string;
  result: BookingResult | null;
  onCancel: () => void;
  onRetry: () => void;
  onTrack: (bookingId?: string) => void;
  onBackHome: () => void;
}

export const BookingFlowModal = memo(function BookingFlowModal({
  visible,
  activeSheet,
  matchingSteps,
  matchingProgress,
  matchingMetrics,
  isCancelling,
  hasError,
  errorMessage,
  result,
  onCancel,
  onRetry,
  onTrack,
  onBackHome,
}: BookingFlowModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  // Single authoritative spring animation: avoids unmount/remount Dialog collisions on Android
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          damping: 24,
          stiffness: 220,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(SHEET_HEIGHT);
      backdropAnim.setValue(0);
    }
  }, [visible, slideAnim, backdropAnim]);

  const handleDismissWithAction = useCallback(
    (action: () => void) => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SHEET_HEIGHT,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        action();
      });
    },
    [slideAnim, backdropAnim]
  );

  const handleCall = useCallback(() => {
    const rawPhone = result?.engineer?.phone;
    if (!rawPhone) {
      Alert.alert('Phone Call', 'Technician contact number is being connected. Please check back in a moment.');
      return;
    }
    const cleanPhone = String(rawPhone).replace(/[^\d+]/g, '');
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Call Error', `Unable to open dialer for ${cleanPhone}`);
    });
  }, [result?.engineer?.phone]);

  const handleChat = useCallback(() => {
    const rawPhone = result?.engineer?.phone;
    if (!rawPhone) {
      Alert.alert('WhatsApp Chat', 'Technician WhatsApp number is not yet available.');
      return;
    }
    const cleanDigits = String(rawPhone).replace(/\D/g, '');
    const formattedPhone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent('Hello, regarding my booking on Mubryx.')}`;
    Linking.openURL(whatsappUrl).catch(() => {
      Linking.openURL(`tel:${cleanDigits}`).catch(() => {
        Alert.alert('Contact Error', `Could not reach technician at ${formattedPhone}`);
      });
    });
  }, [result?.engineer?.phone]);

  const pct = Math.round(matchingProgress * 100);
  const isAssignedView = activeSheet === 'assigned';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (isAssignedView) {
          handleDismissWithAction(onBackHome);
        }
      }}>
      {/* 1. Fullscreen Backdrop Scrim */}
      <TouchableWithoutFeedback onPress={() => {}}>
        <Animated.View style={[s.backdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      {/* 2. Single Continuous Slide-Up Sheet (Never tears down across states) */}
      <Animated.View
        style={[
          s.sheet,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          { transform: [{ translateY: slideAnim }] },
        ]}>
        {/* Drag Handle Indicator */}
        <View style={s.handleWrap}>
          <View style={s.handle} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          {!isAssignedView ? (
            /* ── VIEW A: FINDING TECHNICIAN ── */
            <>
              <View style={s.heroSection}>
                <View style={s.heroIconWrap}>
                  <Text style={s.heroEmoji}>🔍</Text>
                </View>
                <Text style={s.heroTitle}>Finding Your Perfect Technician</Text>
                <Text style={s.heroSub}>
                  Matching your booking with the nearest verified technician based on availability, ratings, and fast arrival.
                </Text>
              </View>

              <View style={s.progressSection}>
                <View style={s.progressHeader}>
                  <Text style={s.progressLabel}>Matching Progress</Text>
                  <Text style={s.progressPct}>{pct}%</Text>
                </View>
                <ProgressBar progress={matchingProgress} />
              </View>

              {hasError ? (
                <ErrorState message={errorMessage} onRetry={onRetry} onCancel={onCancel} />
              ) : (
                <>
                  <View style={s.stepsSection}>
                    {matchingSteps.map((step) => (
                      <StepRow key={step.id} step={step} />
                    ))}
                  </View>

                  <View style={s.metricsSection}>
                    <Text style={s.metricsTitle}>Live Matching Data</Text>
                    <View style={s.metricsGrid}>
                      <MetricCard emoji="📍" label="Search Radius" value={matchingMetrics.searchRadius} />
                      <MetricCard emoji="👷" label="Nearby Engineers" value={String(matchingMetrics.nearbyEngineers || '—')} />
                    </View>
                    <View style={[s.metricsGrid, { marginTop: Spacing.sm }]}>
                      <MetricCard emoji="★" label="Best Rating" value={matchingMetrics.bestMatchRating} />
                      <MetricCard emoji="⏱" label="Est. Arrival" value={matchingMetrics.estimatedArrival} />
                    </View>
                  </View>

                  <Pressable
                    style={({ pressed }) => [s.cancelBtn, pressed && s.cancelBtnPressed]}
                    onPress={onCancel}
                    disabled={isCancelling}
                    android_ripple={undefined}>
                    <Text style={s.cancelText}>
                      {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                    </Text>
                  </Pressable>
                </>
              )}
            </>
          ) : (
            /* ── VIEW B: TECHNICIAN ASSIGNED & CONFIRMED ── */
            <>
              <View style={s.successHeader}>
                <View style={s.successIconWrap}>
                  <Text style={s.successEmoji}>🎉</Text>
                </View>
                <Text style={s.successTitle}>
                  {result?.engineer ? 'Great News!' : 'Booking Confirmed!'}
                </Text>
                <Text style={s.successSub}>
                  {result?.engineer ? (
                    <>
                      <Text style={s.successName}>{result.engineer.name}</Text> has accepted your booking and is on the way.
                    </>
                  ) : (
                    'Your order is confirmed and our dispatch team is assigning your specialist.'
                  )}
                </Text>
                <View style={s.bookingIdRow}>
                  <Text style={s.bookingIdLabel}>Booking ID</Text>
                  <Text style={s.bookingId}>{String(result?.bookingId || result?.bookingNumber || 'MBX-CONFIRMED')}</Text>
                </View>
              </View>

              {/* Start OTP Card */}
              <OTPCard otp={result?.otp} />

              {/* Assigned Engineer Card */}
              {result?.engineer && <EngineerCard engineer={result.engineer} />}

              {/* Quick Actions (Call / Chat / Track) */}
              {result?.engineer && (
                <QuickActions
                  onCall={handleCall}
                  onChat={handleChat}
                  onTrack={() => handleDismissWithAction(() => onTrack(result?.bookingId || (result as any)?.id))}
                />
              )}

              {/* Service Summary Card */}
              <View style={s.summaryCard}>
                <View style={s.summaryRow}>
                  <Text style={s.summaryIcon}>{result?.serviceIcon || '🔧'}</Text>
                  <View style={s.summaryInfo}>
                    <Text style={s.summaryService} numberOfLines={1}>
                      {result?.serviceName || 'Home Service'}
                    </Text>
                    <Text style={s.summaryMeta}>
                      {result?.scheduledDate || 'Today'} · {result?.scheduledTime || 'ASAP'}
                    </Text>
                  </View>
                  <Text style={s.summaryPrice}>₹{formatPrice(result?.price ?? 0)}</Text>
                </View>
              </View>
            </>
          )}
        </ScrollView>

        {/* Action Footer for Assigned State */}
        {isAssignedView && (
          <View style={s.footer}>
            <Pressable
              style={({ pressed }) => [s.trackBtn, pressed && s.btnPressed]}
              onPress={() => handleDismissWithAction(() => onTrack(result?.bookingId || (result as any)?.id))}
              android_ripple={undefined}>
              <Text style={s.trackBtnText}>Track Service</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [s.homeBtn, pressed && s.btnPressed]}
              onPress={() => handleDismissWithAction(onBackHome)}
              android_ripple={undefined}>
              <Text style={s.homeBtnText}>Back to Home</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>
    </Modal>
  );
});

const s = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10,22,40,0.65)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SHEET_HEIGHT,
    backgroundColor: Brand.white,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.18, shadowRadius: 20 },
      android: { elevation: 24 },
    }),
  },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 44, height: 4, borderRadius: 2, backgroundColor: Brand.border },
  scroll: { flexGrow: 0 },
  scrollContent: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.base,
    gap: Spacing.base,
  },
  // Hero (Finding)
  heroSection: { alignItems: 'center', gap: Spacing.xs },
  heroIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    ...Shadow.md,
  },
  heroEmoji: { fontSize: 30 },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Brand.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  heroSub: {
    ...Typography.small,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  // Progress
  progressSection: { gap: 6 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: {
    ...Typography.caption,
    color: Brand.textMuted,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  progressPct: { ...Typography.bodyMedium, color: Brand.primary, fontWeight: '700' as const },
  // Steps
  stepsSection: {
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  stepIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Brand.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepIconDone: { backgroundColor: Brand.success },
  stepIconActive: { backgroundColor: Brand.primarySoft },
  stepDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Brand.textMuted },
  stepLabel: { flex: 1, ...Typography.smallMedium, color: Brand.textMuted },
  stepLabelDone: { color: Brand.textPrimary, fontWeight: '600' as const },
  stepLabelActive: { color: Brand.primary, fontWeight: '700' as const },
  stepDoneBadge: {
    backgroundColor: Brand.successSoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  stepDoneBadgeText: { fontSize: 9, fontWeight: '700' as const, color: Brand.success },
  // Metrics
  metricsSection: { gap: Spacing.xs },
  metricsTitle: {
    ...Typography.caption,
    color: Brand.textMuted,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  metricsGrid: { flexDirection: 'row', gap: Spacing.sm },
  // Cancel
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  cancelBtnPressed: { opacity: 0.6 },
  cancelText: { ...Typography.smallMedium, color: Brand.textMuted, fontWeight: '500' as const },
  // Success header (Assigned)
  successHeader: { alignItems: 'center', gap: 6 },
  successIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Brand.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  successEmoji: { fontSize: 28 },
  successTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Brand.textPrimary,
    letterSpacing: -0.4,
  },
  successSub: {
    ...Typography.body,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  successName: { fontWeight: '700' as const, color: Brand.textPrimary },
  bookingIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Brand.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    marginTop: 2,
  },
  bookingIdLabel: { ...Typography.caption, color: Brand.textMuted },
  bookingId: { ...Typography.caption, color: Brand.primary, fontWeight: '700' as const },
  // Summary card
  summaryCard: {
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  summaryIcon: { fontSize: 28 },
  summaryInfo: { flex: 1, gap: 3 },
  summaryService: { ...Typography.bodyMedium, color: Brand.textPrimary, fontWeight: '600' as const },
  summaryMeta: { ...Typography.caption, color: Brand.textMuted },
  summaryPrice: { fontSize: 18, fontWeight: '800' as const, color: Brand.textPrimary, letterSpacing: -0.3 },
  // Footer
  footer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Brand.borderLight,
    gap: Spacing.sm,
  },
  trackBtn: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.xl,
    paddingVertical: 14,
    alignItems: 'center',
  },
  trackBtnText: { ...Typography.bodyMedium, color: Brand.white, fontWeight: '700' as const, letterSpacing: -0.2 },
  homeBtn: {
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.xl,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  homeBtnText: { ...Typography.bodyMedium, color: Brand.textSecondary, fontWeight: '600' as const },
  btnPressed: { opacity: 0.75 },
});
