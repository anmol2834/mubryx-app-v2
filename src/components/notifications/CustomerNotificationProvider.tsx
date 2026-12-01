import { useBookingsQuery } from '@/hooks/queries/useBookingsQuery';
import React, { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { customerNotificationService } from '@/services/notifications/customerNotificationService';
import { useSafeLastNotificationResponse } from '@/services/notifications/safeNotifications';
import { socketManager } from '@/lib/socket';

import { applyBookingRealtimeUpdate, subscribeToAllBookingEvents } from '@/services/booking/bookingCacheReconciler';

export function CustomerNotificationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const tokens = useAuthStore((state) => state.tokens);
  const upcomingQuery = useBookingsQuery('upcoming');

  // Auto-join active upcoming booking rooms so real-time events & location updates arrive anywhere
  useEffect(() => {
    if (upcomingQuery.data && Array.isArray(upcomingQuery.data)) {
      const terminal = new Set(['COMPLETED', 'CANCELLED', 'FAILED', 'SERVICE_COMPLETED']);
      const activeIds = new Set<string>();
      upcomingQuery.data.forEach((b) => {
        const id = b.id || b.bookingId;
        if (id && !terminal.has(b.status)) {
          activeIds.add(id);
          socketManager.ensureBooking(id);
        } else if (id && terminal.has(b.status)) {
          socketManager.leaveBooking(id, true);
        }
      });
    }
  }, [upcomingQuery.data]);
  const user = useAuthStore((state) => state.user);

  const lastNotificationResponse = useSafeLastNotificationResponse();
  const handledNotifications = useRef<Set<string>>(new Set());

  // ─── Notification tap deep-link handler ──────────────────────────────────────
  const handleNotificationTap = useCallback((data: any) => {
    const rawData = data?.data || data;
    if (!rawData) return;

    const bookingId = String(rawData?.bookingId || rawData?.id || '').trim();
    const type = String(rawData?.type || '').toUpperCase();

    console.log('[CustomerNotifications] User tapped notification:', { type, bookingId });

    if (bookingId) {
      applyBookingRealtimeUpdate(queryClient, rawData, 'NotificationTap');
    }

    if (type === 'REVIEW_REQUESTED' && bookingId) {
      const { useCompulsoryReviewStore } = require('@/store/compulsoryReviewStore');
      useCompulsoryReviewStore.getState().setPendingReview({
        bookingId,
        technicianName: rawData.technicianName || 'Your Technician',
        serviceTitle: rawData.serviceTitle || 'Service Request',
      });
    }

    // Route to appropriate screen
    if (type.includes('BOOKING') || type.includes('TECHNICIAN') || type.includes('REVIEW') || bookingId) {
      try {
        if (bookingId) {
          router.push({ pathname: '/tracker', params: { bookingId } });
        } else {
          router.push('/tracker');
        }
      } catch (err) {
        console.warn('[CustomerNotifications] Deep-link navigation error:', err);
      }
    }
  }, [queryClient, router]);

  // ─── Cold-boot notification response handler (app launched by tap) ────────────
  useEffect(() => {
    if (!lastNotificationResponse) return;

    const identifier = lastNotificationResponse?.notification?.request?.identifier;
    if (identifier) {
      if (handledNotifications.current.has(identifier)) return;
      handledNotifications.current.add(identifier);
    }

    const data = lastNotificationResponse?.notification?.request?.content?.data;
    if (data) {
      console.log('[CustomerNotifications] Processing cold-boot notification launch');
      handleNotificationTap(data);
    }
  }, [lastNotificationResponse, handleNotificationTap]);

  // ─── Foreground & Background Runtime Listeners ────────────────────────────────
  useEffect(() => {
    const cleanupListeners = customerNotificationService.setupNotificationListeners({
      onNotificationReceived: (notification: any) => {
        const data = notification?.request?.content?.data;
        console.log('[CustomerNotifications] Foreground notification received:', data);
        if (data) {
          applyBookingRealtimeUpdate(queryClient, data, 'ForegroundNotification');
        }
      },
      onNotificationResponse: (response: any) => {
        const identifier = response?.notification?.request?.identifier;
        if (identifier) {
          if (handledNotifications.current.has(identifier)) return;
          handledNotifications.current.add(identifier);
        }

        const data = response?.notification?.request?.content?.data;
        if (data) {
          handleNotificationTap(data);
        }
      },
    });

    return () => {
      cleanupListeners();
    };
  }, [handleNotificationTap, queryClient]);

  // ─── Auto-initialize FCM when authenticated ──────────────────────────────────
  useEffect(() => {
    if (tokens?.accessToken && user?.id) {
      customerNotificationService.initialize(user.id);
    }
  }, [tokens?.accessToken, user?.id]);

  // ─── Real-Time Global Socket Synchronization ─────────────────────────────────
  useEffect(() => {
    if (!tokens?.accessToken) return;

    const socket = socketManager.connect();
    if (!socket) return;

    const unsubscribe = subscribeToAllBookingEvents(socket, (payload, eventName) => {
      console.log(`[CustomerNotificationProvider] Real-time '${eventName}' received:`, payload?.id || payload?.bookingId);
      // In-place server-state cache reconciliation: ZERO redundant REST fetches!
      applyBookingRealtimeUpdate(queryClient, payload, 'CustomerNotificationProvider');
    });

    return () => {
      unsubscribe();
    };
  }, [tokens?.accessToken, queryClient]);

  return <>{children}</>;
}
