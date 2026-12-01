import { memo, useCallback, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import { useCompulsoryReviewStore } from '@/store/compulsoryReviewStore';
import { openInvoiceLink } from '@/utils/invoiceLink';
import { $variables, styles } from '../track.styles';

import { BookingStatusCard } from '../../TrackService/components/BookingStatusCard';
import { EngineerCard } from '../../TrackService/components/EngineerCard';
import { ServiceDetailsCard } from '../../TrackService/components/ServiceDetailsCard';
import { TrackBottomActions } from '../../TrackService/components/TrackActions';
import { TrackHeader } from '../../TrackService/components/TrackHeader';
import { TrackTimeline } from '../../TrackService/components/TrackTimeline';
import { useTrackDetail } from '../hooks/useTrackDetail';
import { TrackDetailSkeleton } from './components/TrackDetailSkeleton';

const DetailError = memo(function DetailError({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={{ fontSize: 36, marginBottom: 8 }}>📡</Text>
      <Text style={styles.emptyTitle}>Unable to Load Tracking Details</Text>
      <Text style={styles.emptySubtitle}>
        We couldn&apos;t connect to our live tracking service. Please check your network and try again.
      </Text>
      <Pressable
        style={styles.emptyBtn}
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry tracking">
        <Text style={styles.emptyBtnText}>Retry</Text>
      </Pressable>
    </View>
  );
});

interface Props {
  bookingId: string;
  prefetchedBooking?: any;
  onBack?: () => void;
}

export const TrackDetails = memo(function TrackDetails({
  bookingId,
  prefetchedBooking,
  onBack = () => {},
}: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isCancelling, setIsCancelling] = useState(false);
  const { booking, isLoading, isRefreshing, hasError, onRefresh, retry } =
    useTrackDetail(bookingId, prefetchedBooking);

  const handleLiveLocation = useCallback(() => {
    Alert.alert('Live Map', 'Real-time GPS tracking is active. Pro is en route.');
  }, []);

  const getPhone = useCallback(async (): Promise<string | null> => {
    let rawPhone =
      booking?.engineer?.phone ||
      (booking?.engineer as any)?.phoneNumber ||
      (booking as any)?.technician?.phone ||
      (booking as any)?.technician?.user?.phone;

    if (rawPhone) return String(rawPhone);

    const targetBookingId = booking?.id || booking?.bookingId || bookingId;
    if (targetBookingId) {
      const cached = queryClient.getQueryData<any>(['booking', targetBookingId]);
      const tech = cached?.technician || cached?.engineer;
      const cachedPhone = tech?.phone || tech?.user?.phone;
      if (cachedPhone) return String(cachedPhone);

      try {
        const res = await bookingService.getBookingById(targetBookingId);
        if (res.ok && res.data) {
          const fetchedTech = (res.data as any).technician || (res.data as any).engineer;
          const fetchedPhone = fetchedTech?.phone || fetchedTech?.user?.phone;
          if (fetchedPhone) return String(fetchedPhone);
        }
      } catch {
        // silent fallback
      }
    }
    return null;
  }, [booking, bookingId, queryClient]);

  const handleCall = useCallback(async () => {
    const rawPhone = await getPhone();
    if (!rawPhone) {
      Alert.alert('Phone Call', 'Technician phone number is not available at the moment.');
      return;
    }
    const cleanPhone = String(rawPhone).replace(/[^\d+]/g, '');
    const telUrl = `tel:${cleanPhone}`;
    Linking.openURL(telUrl).catch(() => {
      Alert.alert('Call Error', `Unable to open dialer for ${cleanPhone}`);
    });
  }, [getPhone]);

  const handleChat = useCallback(async () => {
    const rawPhone = await getPhone();
    if (!rawPhone) {
      Alert.alert('WhatsApp Chat', 'Technician phone number is not available for WhatsApp chat.');
      return;
    }
    const cleanDigits = String(rawPhone).replace(/\D/g, '');
    const formattedPhone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      'Hello, regarding my booking on Mubryx.'
    )}`;
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('WhatsApp Error', 'Could not open WhatsApp on this device.');
    });
  }, [getPhone]);

  const handleHelp = useCallback(
    () => Alert.alert('Customer Support', 'Our support team has been notified and will reach out.'),
    []
  );

  const handleCancel = useCallback(() => {
    if (isCancelling) return;
    const targetId = booking?.id || booking?.bookingId || bookingId;
    if (!targetId) return;

    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this booking?', [
      { text: 'Keep Booking', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          setIsCancelling(true);
          try {
            const res = await bookingService.cancelBooking(targetId, {
              reason: 'Customer cancelled from tracking',
            });
            if (res.ok) {
              queryClient.invalidateQueries({ queryKey: ['bookings'] });
              queryClient.invalidateQueries({ queryKey: ['booking', targetId] });
              Alert.alert('Booking Cancelled', 'Your booking has been cancelled.', [
                { text: 'OK', onPress: onBack },
              ]);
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
    ]);
  }, [booking?.bookingId, booking?.id, bookingId, isCancelling, onBack, queryClient]);

  const handleInvoice = useCallback(() => {
    void openInvoiceLink(booking?.id || bookingId, booking?.invoiceUrl, 'Invoice Pending');
  }, [booking?.invoiceUrl, booking?.id, bookingId]);

  const handleBookAgain = useCallback(() => {
    router.push('/');
  }, [router]);

  const handleRate = useCallback(() => {
    if (booking?.isReviewed) {
      Alert.alert('Already Reviewed', 'Thank you! You have already submitted a review for this service.');
      return;
    }
    const targetId = booking?.id || booking?.bookingId || bookingId;
    if (!targetId) return;
    void useCompulsoryReviewStore.getState().setPendingReview(
      {
        bookingId: targetId,
        bookingNumber: booking?.bookingNumber,
        serviceTitle: booking?.serviceName,
        technicianName: booking?.engineer?.name,
        technicianPhoto: booking?.engineer?.photo || null,
      },
      true,
      true,
    );
  }, [booking, bookingId]);

  const showEngineer =
    booking?.engineer !== null && booking?.currentStage !== 'confirmed';

  const displayHeaderBookingId =
    isLoading
      ? '...'
      : booking?.bookingNumber ||
        (booking?.bookingId && booking.bookingId.startsWith('MBX')
          ? booking.bookingId
          : bookingId.startsWith('MBX')
          ? bookingId
          : `#MBX-${String(booking?.id || bookingId).slice(-6).toUpperCase()}`);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      <TrackHeader bookingId={displayHeaderBookingId} onBack={onBack} />

      {isLoading && !booking && <TrackDetailSkeleton />}
      {!isLoading && hasError && !booking && <DetailError onRetry={retry} />}

      {booking && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: 60 + insets.bottom }}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[$variables.primaryDark]}
              tintColor={$variables.primaryDark}
            />
          }>
          <BookingStatusCard booking={booking} />

          <TrackTimeline stages={booking.stages} onLiveLocation={handleLiveLocation} />

          {showEngineer && booking.engineer && (
            <EngineerCard
              engineer={booking.engineer}
              onCall={handleCall}
              onChat={handleChat}
              hideContactActions={booking.currentStage === 'completed'}
            />
          )}

          <ServiceDetailsCard booking={booking} />

          <TrackBottomActions
            currentStage={booking.currentStage}
            onHelp={handleHelp}
            onCancel={handleCancel}
            onInvoice={handleInvoice}
            onBookAgain={handleBookAgain}
            onRate={handleRate}
          />
        </ScrollView>
      )}
    </View>
  );
});
