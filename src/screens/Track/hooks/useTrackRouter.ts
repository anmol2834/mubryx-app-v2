import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useBookingsQuery } from '@/hooks/queries/useBookingsQuery';
import { mapApiBookingToActiveBooking } from '../services/trackingService';
import { isLiveBooking, sortBookingsByProgress } from '../utils';
import { socketManager } from '@/lib/socket';
import { applyBookingRealtimeUpdate, subscribeToAllBookingEvents } from '@/services/booking/bookingCacheReconciler';
import type { ActiveBooking, TrackView } from '../types';

export interface UseTrackRouterReturn {
  view: TrackView;
  bookings: ActiveBooking[];
  isRefreshing: boolean;
  onRefresh: () => Promise<void>;
  /** Call when user taps a booking card to drill into detail */
  openDetail: (bookingId: string) => void;
  /** Call to go back from detail → list / empty state */
  backFromDetail: () => void;
  retry: () => void;
}

export function useTrackRouter(isActive: boolean, targetBookingId?: string | null): UseTrackRouterReturn {
  const queryClient = useQueryClient();
  const [manualDetailId, setManualDetailId] = useState<string | null>(null);

  // Authoritative server-state for upcoming bookings cached by TanStack Query
  const upcomingQuery = useBookingsQuery('upcoming');

  const bookings = useMemo<ActiveBooking[]>(() => {
    const rawList = upcomingQuery.data;
    if (!rawList || !Array.isArray(rawList)) return [];
    const active = rawList.map(mapApiBookingToActiveBooking).filter(isLiveBooking);
    return sortBookingsByProgress(active);
  }, [upcomingQuery.data]);

  const view = useMemo<TrackView>(() => {
    if (upcomingQuery.isLoading && bookings.length === 0) {
      return { kind: 'loading' };
    }

    const explicitId = targetBookingId || manualDetailId;
    if (explicitId) {
      return { kind: 'detail', bookingId: explicitId };
    }

    if (bookings.length === 0) {
      return { kind: 'empty' };
    }
    return { kind: 'list' };
  }, [upcomingQuery.isLoading, bookings, targetBookingId, manualDetailId]);

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await upcomingQuery.refetch();
    } finally {
      setIsPullRefreshing(false);
    }
  }, [upcomingQuery]);

  const retry = useCallback(() => {
    upcomingQuery.refetch();
  }, [upcomingQuery]);

  const openDetail = useCallback((bookingId: string) => {
    setManualDetailId(bookingId);
  }, []);

  const backFromDetail = useCallback(() => {
    setManualDetailId(null);
  }, []);

  // ─── Real-Time Socket Synchronization Across All Lifecycle Events ───────────
  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    const unsubscribe = subscribeToAllBookingEvents(socket, (payload, eventName) => {
      console.log(`[useTrackRouter] Real-time '${eventName}' received:`, payload?.id || payload?.bookingId);
      // In-place server-state cache update: ZERO redundant REST fetches!
      applyBookingRealtimeUpdate(queryClient, payload, 'useTrackRouter');
    });

    return () => {
      unsubscribe();
    };
  }, [queryClient]);

  return {
    view,
    bookings,
    isRefreshing: isPullRefreshing,
    onRefresh,
    openDetail,
    backFromDetail,
    retry,
  };
}
