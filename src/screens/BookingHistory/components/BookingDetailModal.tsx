import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { $variables, styles } from '../bookingHistory.styles';

export interface BookingData {
  id: string;
  bookingId?: string;
  service: string;
  category: string;
  date: string;
  time: string;
  status: string;
  statusColor?: string;
  statusBg?: string;
  amount: string;
  amountRaw?: number;
  technician: string;
  technicianPhone?: string;
  rating?: number;
  location?: string;
  address?: string;
  image: any;
  invoiceUrl?: string | null;
  invoiceNumber?: string | null;
  items?: any[];
}

export interface BookingDetailModalRef {
  present: () => void;
  dismiss: () => void;
}

interface BookingDetailModalProps {
  booking: BookingData | null;
  visible?: boolean;
  onClose: () => void;
}

function CloseIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSecondary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function MapPinIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <Circle cx={12} cy={10} r={3} />
    </Svg>
  );
}

function ClockIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={10} />
      <Path d="M12 6v6l4 2" />
    </Svg>
  );
}

function PhoneIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 1.72 2.02z" />
    </Svg>
  );
}

function CheckmarkIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="20 6 9 17 4 12" />
    </Svg>
  );
}

const SCREEN_HEIGHT = Dimensions.get('window').height;

export const BookingDetailModal = forwardRef<BookingDetailModalRef, BookingDetailModalProps>(
  function BookingDetailModal({ booking, visible: propsVisible, onClose }, ref) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { addItem } = useCartMutations();

    const [isOpen, setIsOpen] = useState(Boolean(propsVisible));
    const [prevVisible, setPrevVisible] = useState(propsVisible);
    const [isRebooking, setIsRebooking] = useState(false);

    if (propsVisible !== undefined && propsVisible !== prevVisible) {
      setPrevVisible(propsVisible);
      if (propsVisible) {
        setIsOpen(true);
      }
    }

    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const animateIn = useCallback(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          damping: 28,
          stiffness: 300,
          mass: 0.8,
          useNativeDriver: true,
        }),
      ]).start();
    }, [fadeAnim, slideAnim]);

    const animateOut = useCallback((callback?: () => void) => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsOpen(false);
        callback?.();
      });
    }, [fadeAnim, slideAnim]);

    useImperativeHandle(ref, () => ({
      present: () => {
        setIsOpen(true);
      },
      dismiss: () => {
        animateOut(onClose);
      },
    }), [animateOut, onClose]);

    useEffect(() => {
      if (propsVisible === false && isOpen) {
        animateOut(onClose);
      }
    }, [propsVisible, isOpen, animateOut, onClose]);

    useEffect(() => {
      if (isOpen) {
        animateIn();
      }
    }, [isOpen, animateIn]);

    const handleDismiss = useCallback(() => {
      animateOut(onClose);
    }, [animateOut, onClose]);

    const handleRebook = useCallback(async () => {
      if (!booking || isRebooking) return;
      setIsRebooking(true);
      try {
        if (booking.items && booking.items.length > 0) {
          for (const sItem of booking.items) {
            const targetId = sItem.serviceId || sItem.id || booking.id;
            await addItem.mutateAsync({
              serviceId: targetId,
              quantity: sItem.quantity || 1,
              serviceData: {
                id: targetId,
                title: sItem.title || booking.service,
                description: sItem.description || booking.service,
                price: sItem.unitPrice || booking.amountRaw || 499,
                discountPrice: sItem.unitPrice || booking.amountRaw || 499,
                categoryId: sItem.category || booking.category,
              },
            });
          }
        } else {
          await addItem.mutateAsync({
            serviceId: booking.id,
            quantity: 1,
            serviceData: {
              id: booking.id,
              title: booking.service,
              description: booking.service,
              price: booking.amountRaw || 499,
              discountPrice: booking.amountRaw || 499,
              categoryId: booking.category,
            },
          });
        }
        handleDismiss();
        router.push('/checkout');
      } catch (err) {
        console.warn('[BookingDetailModal] Rebook error:', err);
        handleDismiss();
        router.push('/checkout');
      } finally {
        setIsRebooking(false);
      }
    }, [booking, isRebooking, addItem, handleDismiss, router]);

    const handleTrack = useCallback(() => {
      if (!booking) return;
      handleDismiss();
      router.push({ pathname: '/', params: { tab: 'track', bookingId: booking.id } });
    }, [booking, handleDismiss, router]);

    const handleCallTech = useCallback(() => {
      const phone = booking?.technicianPhone || '+918000000000';
      Linking.openURL(`tel:${phone}`).catch(() => {
        Alert.alert('Call Failed', 'Unable to initiate phone call.');
      });
    }, [booking]);

    const handleInvoice = useCallback(() => {
      const invoiceUrl = booking?.invoiceUrl;
      const downloadFallback = booking?.id ? `/api/v1/bookings/${booking.id}/invoice` : null;
      const targetUrl = invoiceUrl || downloadFallback;

      if (!targetUrl) {
        Alert.alert('Tax Invoice', 'Your invoice is being processed and will be available shortly.');
        return;
      }

      const rawApi = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
      const serverOrigin = rawApi.replace(/\/api\/v1\/?$/, '').replace(/\/v1\/?$/, '').replace(/\/$/, '');
      const fullUrl = targetUrl.startsWith('http')
        ? targetUrl
        : `${serverOrigin}${targetUrl.startsWith('/') ? '' : '/'}${targetUrl}`;

      Linking.openURL(fullUrl).catch(() =>
        Alert.alert('Error', 'Could not open invoice link')
      );
    }, [booking]);

    if (!isOpen || !booking) return null;

    const isCompleted = booking.status.toLowerCase().includes('complete');
    const isCancelled = booking.status.toLowerCase().includes('cancel');
    const orderNumber = booking.bookingId || `#MBX-${booking.id.slice(0, 8).toUpperCase()}`;
    const displayLocation = booking.address || booking.location || 'Your Registered Service Address';

    return (
      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={handleDismiss}
        statusBarTranslucent>
        <View style={styles.modalOverlay}>
          {/* Backdrop Tap to dismiss */}
          <Animated.View
            style={[
              { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
              { opacity: fadeAnim },
            ]}>
            <Pressable style={{ flex: 1 }} onPress={handleDismiss} />
          </Animated.View>

          {/* Slide-up Container */}
          <Animated.View
            style={[
              styles.modalContentContainer,
              { transform: [{ translateY: slideAnim }] },
              { paddingBottom: insets.bottom || 16 },
            ]}>
            <View style={styles.modalHandlePill} />

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalHeaderTitle}>Order Details</Text>
                <Text style={styles.bookingNumberText}>{orderNumber}</Text>
              </View>
              <Pressable
                style={styles.modalCloseBtn}
                onPress={handleDismiss}
                accessibilityRole="button"
                accessibilityLabel="Close">
                <CloseIcon />
              </Pressable>
            </View>

            {/* Modal Scroll Content */}
            <ScrollView
              style={styles.modalScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}>
              {/* Stepper Timeline (Amazon/Flipkart Tracker) */}
              <View style={styles.stepperContainer}>
                <Text style={styles.stepperTitle}>Service Status Timeline</Text>

                <View style={styles.stepRow}>
                  <View style={[styles.stepLine, isCompleted && styles.stepLineActive]} />
                  <View style={[styles.stepDot, styles.stepDotDone]}>
                    <CheckmarkIcon />
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={[styles.stepLabel, styles.stepLabelDone]}>Booking Confirmed</Text>
                    <Text style={styles.stepTime}>{booking.date}</Text>
                  </View>
                </View>

                <View style={styles.stepRow}>
                  <View style={[styles.stepLine, isCompleted && styles.stepLineActive]} />
                  <View style={[styles.stepDot, isCompleted ? styles.stepDotDone : styles.stepDotCurrent]}>
                    {isCompleted ? <CheckmarkIcon /> : <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' }} />}
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={[styles.stepLabel, isCompleted ? styles.stepLabelDone : styles.stepLabelCurrent]}>
                      Professional Assigned
                    </Text>
                    <Text style={styles.stepTime}>{booking.technician || 'Certified Mubryx Pro'}</Text>
                  </View>
                </View>

                <View style={styles.stepRow}>
                  <View style={[styles.stepDot, isCompleted ? styles.stepDotDone : isCancelled ? { backgroundColor: '#DC2626', borderColor: '#DC2626' } : styles.stepDot]}>
                    {isCompleted ? <CheckmarkIcon /> : null}
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={[styles.stepLabel, isCompleted && styles.stepLabelDone, isCancelled && { color: '#DC2626' }]}>
                      {isCancelled ? 'Booking Cancelled' : isCompleted ? 'Service Completed' : 'Service Execution'}
                    </Text>
                    <Text style={styles.stepTime}>
                      {isCompleted ? 'Finished on schedule' : isCancelled ? 'Refund processed if paid' : `Slot: ${booking.time}`}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Service & Product Info */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Booked Service</Text>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <View style={styles.thumbnailWrapper}>
                    <Image source={booking.image} style={styles.thumbnailImage} resizeMode="cover" />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.serviceTitle}>{booking.service}</Text>
                    <View style={styles.categoryBadgeRow}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>{booking.category}</Text>
                      </View>
                    </View>
                    <Text style={styles.totalAmountText}>{booking.amount}</Text>
                  </View>
                </View>
              </View>

              {/* Appointment Schedule & Address */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Appointment & Address</Text>
                <View style={styles.modalDetailRow}>
                  <ClockIcon />
                  <View style={styles.modalDetailTextWrap}>
                    <Text style={styles.modalDetailLabel}>Scheduled Slot</Text>
                    <Text style={styles.modalDetailValue}>{booking.date} • {booking.time}</Text>
                  </View>
                </View>
                <View style={styles.modalDetailRow}>
                  <MapPinIcon />
                  <View style={styles.modalDetailTextWrap}>
                    <Text style={styles.modalDetailLabel}>Service Location</Text>
                    <Text style={styles.modalDetailValue}>{displayLocation}</Text>
                  </View>
                </View>
              </View>

              {/* Technician Profile Card */}
              {booking.technician && booking.technician !== '-' && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Service Expert</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        backgroundColor: $variables.primaryLight,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1,
                        borderColor: '#BFDBFE',
                      }}>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: $variables.primaryDark }}>
                          {booking.technician.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: $variables.textPrimary }}>
                          {booking.technician}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
                          <StarIcon />
                          <Text style={{ fontSize: 11, fontWeight: '700', color: $variables.textPrimary }}>
                            {booking.rating || '4.9'}
                          </Text>
                          <Text style={{ fontSize: 11, color: $variables.textMuted }}>• Certified Engineer</Text>
                        </View>
                      </View>
                    </View>
                    {!isCompleted && !isCancelled && Boolean(booking.technicianPhone) && (
                      <Pressable
                        style={[styles.btnActionSecondary, { flexDirection: 'row', gap: 4 }]}
                        onPress={handleCallTech}>
                        <PhoneIcon />
                        <Text style={styles.btnActionSecondaryText}>Call</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              )}

              {/* Payment Breakdown (Flipkart Style) */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Price Details</Text>
                <View style={styles.modalBillRow}>
                  <Text style={styles.modalBillLabel}>Service Charges</Text>
                  <Text style={styles.modalBillValue}>{booking.amount}</Text>
                </View>
                <View style={styles.modalBillRow}>
                  <Text style={styles.modalBillLabel}>Convenience & Safety Fee</Text>
                  <Text style={[styles.modalBillValue, { color: '#059669' }]}>FREE</Text>
                </View>
                <View style={styles.modalBillRow}>
                  <Text style={styles.modalBillLabel}>Applicable Taxes</Text>
                  <Text style={styles.modalBillValue}>Included</Text>
                </View>
                <View style={styles.modalBillTotalRow}>
                  <Text style={styles.modalBillTotalLabel}>Total Amount Paid</Text>
                  <Text style={styles.modalBillTotalValue}>{booking.amount}</Text>
                </View>
              </View>
            </ScrollView>

            {/* Modal Bottom Actions */}
            <View style={styles.modalFooterActions}>
              {isCompleted ? (
                <>
                  <Pressable
                    style={[styles.btnActionSecondary, { flex: 1 }]}
                    onPress={handleInvoice}>
                    <Text style={styles.btnActionSecondaryText}>Invoice</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.btnActionPrimary, { flex: 1.6 }]}
                    onPress={handleRebook}
                    disabled={isRebooking}>
                    <Text style={styles.btnActionPrimaryText}>
                      {isRebooking ? 'Adding to Cart...' : 'Rebook Service'}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable
                    style={[styles.btnActionSecondary, { flex: 1 }]}
                    onPress={() => {
                      handleDismiss();
                      router.push('/help-center');
                    }}>
                    <Text style={styles.btnActionSecondaryText}>Need Help</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.btnActionPrimary, { flex: 1.6 }]}
                    onPress={handleTrack}>
                    <Text style={styles.btnActionPrimaryText}>Track Pro</Text>
                  </Pressable>
                </>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }
);
