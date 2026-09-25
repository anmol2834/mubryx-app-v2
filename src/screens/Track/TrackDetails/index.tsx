/**
 * TrackDetails — dynamically renders booking data by bookingId.
 * The UI is 100% preserved from the existing TrackServiceScreen.
 * Only the data source changes: it now loads by bookingId param.
 */

import { Brand, Spacing, Typography } from '@/constants/brand';
import { memo, useCallback } from 'react';
import { Alert, Linking, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Re-use every existing TrackService component unchanged
import { BookingStatusCard } from '../../TrackService/components/BookingStatusCard';
import { EngineerCard } from '../../TrackService/components/EngineerCard';
import { ServiceDetailsCard } from '../../TrackService/components/ServiceDetailsCard';
import { TrackBottomActions } from '../../TrackService/components/TrackActions';
import { TrackHeader } from '../../TrackService/components/TrackHeader';
import { TrackTimeline } from '../../TrackService/components/TrackTimeline';

import { useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import { useTrackDetail } from '../hooks/useTrackDetail';
import type { ActiveBooking } from '../types';
import { TrackDetailSkeleton } from './components/TrackDetailSkeleton';

const Divider = memo(function Divider() {
  return <View style={s.divider} />;
});

// ─── Error state ──────────────────────────────────────────────────────────────

const DetailError = memo(function DetailError({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={s.errorState}>
      <Text style={s.errorEmoji}>📡</Text>
      <Text style={s.errorTitle}>Couldn&apos;t load booking</Text>
      <Text style={s.errorSub}>Check your connection and try again.</Text>
      <Pressable onPress={onRetry}><Text style={s.errorRetry}>Retry</Text></Pressable>
    </View>
  );
});

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  bookingId: string;
  /** Booking already in memory (from list) — avoids a redundant service call */
  prefetchedBooking?: any;
  onBack?: () => void;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export const TrackDetails = memo(function TrackDetails({
  bookingId,
  prefetchedBooking,
  onBack = () => {},
}: Props) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { booking, isLoading, isRefreshing, hasError, onRefresh, retry } = useTrackDetail(bookingId, prefetchedBooking);

  const handleLiveLocation = useCallback(() => {
    Alert.alert('Live Location', 'Live map integration coming soon.');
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
      // Check in-memory query cache first to avoid redundant network call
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
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent('Hello, regarding my booking on Mubryx.')}`;
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('WhatsApp Error', 'Could not open WhatsApp on this device.');
    });
  }, [getPhone]);
  const handleHelp    = useCallback(() => Alert.alert('Help', 'Support team will contact you shortly.'), []);
  const handleCancel  = useCallback(() => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: () => {} },
    ]);
  }, []);
  const handleInvoice   = useCallback(() => {
    if (booking?.invoiceUrl) {
      Linking.openURL(booking.invoiceUrl).catch(() =>
        Alert.alert('Error', 'Could not open invoice URL'),
      );
    } else {
      Alert.alert('Invoice Pending', 'Your tax invoice is being processed and will be available shortly.');
    }
  }, [booking?.invoiceUrl]);
  const handleBookAgain = useCallback(() => Alert.alert('Book Again', 'Redirecting to booking...'), []);
  const handleRate      = useCallback(() => Alert.alert('Rate Service', 'Rating screen coming soon.'), []);

  const showEngineer =
    booking?.engineer !== null &&
    booking?.currentStage !== 'confirmed';

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />

      <TrackHeader
        bookingId={
          isLoading
            ? '...'
            : (booking?.bookingNumber ||
               (booking?.bookingId && booking.bookingId.startsWith('MBX')
                 ? booking.bookingId
                 : (bookingId.startsWith('MBX')
                     ? bookingId
                     : `MBX-${String(booking?.id || bookingId).slice(-6).toUpperCase()}`)))
        }
        onBack={onBack}
      />

      {isLoading && !booking && <TrackDetailSkeleton />}
      {!isLoading && hasError && !booking && <DetailError onRetry={retry} />}

      {booking && (
        <ScrollView
          style={s.scroll}
          contentContainerStyle={[s.content, { paddingBottom: 48 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[Brand.primary]}
              tintColor={Brand.primary}
            />
          }>

          <BookingStatusCard booking={booking} />
          <Divider />
          <TrackTimeline stages={booking.stages} onLiveLocation={handleLiveLocation} />

          {showEngineer && booking.engineer && (
            <>
              <Divider />
              <EngineerCard engineer={booking.engineer} onCall={handleCall} onChat={handleChat} />
            </>
          )}

          <Divider />
          <ServiceDetailsCard booking={booking} />
          <Divider />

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

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.offWhite,
  },
  scroll:  { flex: 1 },
  content: { backgroundColor: Brand.offWhite },
  divider: {
    height: 8,
    backgroundColor: Brand.offWhite,
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xxl,
  },
  errorEmoji: { fontSize: 40 },
  errorTitle: {
    ...Typography.h4,
    color: Brand.textPrimary,
    textAlign: 'center',
  },
  errorSub: {
    ...Typography.small,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  errorRetry: {
    ...Typography.bodyMedium,
    color: Brand.primary,
    fontWeight: '700' as const,
    marginTop: Spacing.sm,
  },
});
