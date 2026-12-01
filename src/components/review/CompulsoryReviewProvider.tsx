import React, { useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { socketManager } from '@/lib/socket';
import { useAuthStore } from '@/store/authStore';
import { apiFetch } from '@/services/apiClient';
import { queryClient } from '@/api/queryClient';
import { useCompulsoryReviewStore } from '@/store/compulsoryReviewStore';
import { applyBookingRealtimeUpdate } from '@/services/booking/bookingCacheReconciler';
import { CompulsoryReviewModal } from './CompulsoryReviewModal';

const FOREGROUND_CHECK_COOLDOWN_MS = 10000;

export function CompulsoryReviewProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.tokens?.accessToken);
  const hydrateStore = useCompulsoryReviewStore((s) => s.hydrateStore);
  const setPendingReview = useCompulsoryReviewStore((s) => s.setPendingReview);
  const setHappyCodeRevealed = useCompulsoryReviewStore((s) => s.setHappyCodeRevealed);
  const clearPendingReview = useCompulsoryReviewStore((s) => s.clearPendingReview);

  const appStateRef = useRef<AppStateStatus>((AppState.currentState as AppStateStatus) || 'active');
  const lastForegroundCheckAtRef = useRef<number>(0);

  // 1. Check backend for any active booking requiring compulsory review
  const checkPendingReviewFromApi = useCallback(async () => {
    if (!token || !user?.id) return;

    try {
      // Shared, deduplicated read: concurrent checks (mount, foreground,
      // fallback poll) reuse one request and a 15s cache.
      const bookings = await queryClient.fetchQuery<any[]>({
        queryKey: ['bookings', user.id, 'all'],
        queryFn: async () => {
          const res = await apiFetch<any[]>('bookings', { method: 'GET' });
          if (!res.ok || !Array.isArray(res.data)) throw new Error(res.error || 'Failed to load bookings');
          return res.data;
        },
        staleTime: 15 * 1000,
      });
      if (Array.isArray(bookings)) {
        const dismissedBookingIds = useCompulsoryReviewStore.getState().dismissedBookingIds;
        const sessionDismissed = useCompulsoryReviewStore.getState().sessionDismissedBookingIds;
        const currentRevealed = useCompulsoryReviewStore.getState().revealedHappyCode;
        const currentPending = useCompulsoryReviewStore.getState().pendingBooking;

        // Find booking where technician has requested review or completed service, but review is not yet submitted
        const pendingBooking = bookings.find(
          (b: any) =>
            ((b.status === 'SERVICE_STARTED' && Boolean(b.reviewRequested)) ||
              b.status === 'SERVICE_COMPLETED' ||
              b.status === 'COMPLETED') &&
            !b.review &&
            !b.isReviewed &&
            !dismissedBookingIds.includes(b.id) &&
            !dismissedBookingIds.includes(b.bookingId)
        );

        if (pendingBooking) {
          const bookingId = pendingBooking.id || pendingBooking.bookingId;
          // If the user already has this booking open and happy code is revealed, don't reset
          if (currentPending?.bookingId === bookingId && currentRevealed) {
            return;
          }

          const isSessionDismissed = sessionDismissed.includes(bookingId);
          const techName = pendingBooking.technician?.fullName || pendingBooking.technician?.user?.name || 'Your Technician';
          const serviceTitle = pendingBooking.items?.[0]?.serviceTitleSnapshot || 'Service Request';

          await setPendingReview(
            {
              bookingId,
              bookingNumber: pendingBooking.bookingNumber,
              serviceTitle,
              technicianName: techName,
              technicianPhoto: pendingBooking.technician?.profilePhoto || null,
            },
            !isSessionDismissed,
            false,
          );
        }
      }
    } catch (err) {
      console.warn('[CompulsoryReviewProvider] Failed to check pending review status:', err);
    }
  }, [token, user?.id, setPendingReview]);

  // 2. Hydrate stored state on mount
  useEffect(() => {
    hydrateStore();
  }, [hydrateStore]);

  // 3. Perform check on mount, app state foreground transitions, and active interval
  useEffect(() => {
    if (token && user?.id) {
      checkPendingReviewFromApi();
    }

    // Fallback poll ONLY while the realtime socket is down; when it is up,
    // review events arrive live and polling would just re-download the list.
    const interval = setInterval(() => {
      if (
        token &&
        user?.id &&
        appStateRef.current === 'active' &&
        !socketManager.getDiagnostics().connected
      ) {
        checkPendingReviewFromApi();
      }
    }, 60000);

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const prevAppState = appStateRef.current;
      appStateRef.current = nextAppState;
      if (prevAppState !== 'active' && nextAppState === 'active') {
        const now = Date.now();
        if (now - lastForegroundCheckAtRef.current < FOREGROUND_CHECK_COOLDOWN_MS) {
          return;
        }
        lastForegroundCheckAtRef.current = now;
        console.log('[CompulsoryReviewProvider] App brought to foreground — checking pending reviews');
        socketManager.connect();
        checkPendingReviewFromApi();
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [token, user?.id, checkPendingReviewFromApi]);

  // 4. Real-time Socket Event Handlers with deduplication
  const lastEventTsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!token || !user?.id) return;

    const socket = socketManager.connect();
    if (!socket) return;

    // Listen for technician "End Service" trigger -> opens compulsory review form
    const handleReviewRequested = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const key = `review_requested_${payload?.bookingId}`;
      const now = Date.now();
      if (lastEventTsRef.current[key] && now - lastEventTsRef.current[key] < 1500) {
        return; // Ignore duplicate network packets delivered within 1.5s
      }
      lastEventTsRef.current[key] = now;

      console.log('[CompulsoryReviewProvider] Real-time review requested event received:', payload?.bookingId);

      if (payload?.bookingId) {
        const techName = payload.technician?.fullName || payload.engineer?.name || 'Your Technician';
        const serviceTitle = payload.serviceTitle || 'Service Request';

        // ALWAYS FORCE OPEN the modal when technician requests review or clicks Resend!
        setPendingReview(
          {
            bookingId: payload.bookingId,
            bookingNumber: payload.bookingNumber,
            serviceTitle,
            technicianName: techName,
            technicianPhoto:
              payload.technician?.profilePhoto || payload.engineer?.photo || null,
          },
          true,
          true, // forceOpen = true! Clears any previous session cut and forces modal open!
        );
      }
    };

    // Also handle status_changed if it carries reviewRequested flag or terminal cancellation
    const handleStatusChanged = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const targetBookingId = payload?.bookingId || payload?.id;
      if (
        (payload?.status === 'CANCELLED' || payload?.status === 'FAILED') &&
        targetBookingId &&
        useCompulsoryReviewStore.getState().pendingBooking?.bookingId === targetBookingId
      ) {
        clearPendingReview();
        return;
      }
      if (payload?.reviewRequested && targetBookingId) {
        handleReviewRequested(envelope);
      }
    };

    const handleCancelled = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const targetBookingId = payload?.bookingId || payload?.id;
      if (
        targetBookingId &&
        useCompulsoryReviewStore.getState().pendingBooking?.bookingId === targetBookingId
      ) {
        clearPendingReview();
      }
    };

    // Listen for review submission or happy code generation -> reveals happy code & refreshes caches
    const handleHappyCodeReveal = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const targetBookingId = payload?.bookingId || payload?.id;
      const key = `review_submitted_${targetBookingId}`;
      const now = Date.now();
      if (lastEventTsRef.current[key] && now - lastEventTsRef.current[key] < 2000) {
        return;
      }
      lastEventTsRef.current[key] = now;

      const currentPendingId = useCompulsoryReviewStore.getState().pendingBooking?.bookingId;
      if (currentPendingId && targetBookingId && currentPendingId !== targetBookingId) {
        return;
      }

      if (payload?.happyCode) {
        setHappyCodeRevealed(String(payload.happyCode));
      }

      if (targetBookingId) {
        applyBookingRealtimeUpdate(queryClient, payload, 'CompulsoryReviewProvider');
      }
    };

    socket.on('booking:review_requested', handleReviewRequested);
    socket.on('booking:status_changed', handleStatusChanged);
    socket.on('booking:review_submitted', handleHappyCodeReveal);
    socket.on('booking:happy_code_generated', handleHappyCodeReveal);
    socket.on('booking:cancelled', handleCancelled);

    return () => {
      socket.off('booking:review_requested', handleReviewRequested);
      socket.off('booking:status_changed', handleStatusChanged);
      socket.off('booking:review_submitted', handleHappyCodeReveal);
      socket.off('booking:happy_code_generated', handleHappyCodeReveal);
      socket.off('booking:cancelled', handleCancelled);
    };
  }, [token, user?.id, setPendingReview, setHappyCodeRevealed, clearPendingReview]);

  return (
    <>
      {children}
      <CompulsoryReviewModal />
    </>
  );
}
