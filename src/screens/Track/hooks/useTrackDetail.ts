import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useBookingQuery } from '@/hooks/queries/useBookingQuery';
import { mapApiBookingToActiveBooking } from '../services/trackingService';
import type { ActiveBooking } from '../types';
import { socketManager } from '@/lib/socket';
import { applyBookingRealtimeUpdate, subscribeToAllBookingEvents } from '@/services/booking/bookingCacheReconciler';

export interface UseTrackDetailReturn {
  booking: ActiveBooking | null;
  isLoading: boolean;
  isRefreshing: boolean;
  hasError: boolean;
  technicianLocation: { latitude: number; longitude: number; heading?: number; speed?: number } | null;
  onRefresh: () => Promise<void>;
  retry: () => void;
}

export function useTrackDetail(
  bookingId: string,
  prefetched: ActiveBooking | null,
): UseTrackDetailReturn {
  const queryClient = useQueryClient();
  const [technicianLocation, setTechnicianLocation] = useState<{
    latitude: number;
    longitude: number;
    heading?: number;
    speed?: number;
  } | null>(null);

  // Authoritative server state managed directly by TanStack Query
  const bookingQuery = useBookingQuery(bookingId);

  // Map server-state booking into UI model (or use prefetched data during hydration)
  const booking = useMemo<ActiveBooking | null>(() => {
    if (bookingQuery.data) {
      return mapApiBookingToActiveBooking(bookingQuery.data);
    }
    return prefetched ?? null;
  }, [bookingQuery.data, prefetched]);

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const isLoading = bookingQuery.isLoading && !booking;
  const isRefreshing = isPullRefreshing;
  const hasError = bookingQuery.isError && !booking;

  const onRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await bookingQuery.refetch();
    } finally {
      setIsPullRefreshing(false);
    }
  }, [bookingQuery]);

  const retry = useCallback(() => {
    bookingQuery.refetch();
  }, [bookingQuery]);

  // ─── Real-Time Socket Synchronization Across All Lifecycle Events ───────────
  useEffect(() => {
    if (!bookingId) return;

    // Join the dedicated booking room idempotently on mount
    socketManager.ensureBooking(bookingId);
    const socket = socketManager.connect();
    if (!socket) return;

    const unsubscribeBookings = subscribeToAllBookingEvents(socket, (payload, eventName) => {
      const targetId = String(payload?.bookingId || payload?.id || '').trim();
      if (targetId === bookingId) {
        console.log(`[useTrackDetail] Authoritative '${eventName}' applied in-place for:`, targetId);
        // Mutate TanStack Query cache directly in-place: ZERO redundant REST refetches!
        applyBookingRealtimeUpdate(queryClient, payload, 'useTrackDetail');
      }
    });

    const onLocationUpdate = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const targetId = String(payload?.bookingId || payload?.id || '').trim();
      if (
        targetId === bookingId &&
        typeof payload.latitude === 'number' &&
        typeof payload.longitude === 'number'
      ) {
        setTechnicianLocation({
          latitude: payload.latitude,
          longitude: payload.longitude,
          heading: payload.heading,
          speed: payload.speed,
        });
      }
    };

    socket.on('technician:location_updated', onLocationUpdate);

    return () => {
      unsubscribeBookings();
      socket.off('technician:location_updated', onLocationUpdate);
      // Keep active booking room subscription alive across tab switches
    };
  }, [bookingId, queryClient]);

  return { booking, isLoading, isRefreshing, hasError, technicianLocation, onRefresh, retry };
}
