import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MATCHING_STEPS,
  STEP_DURATIONS_MS,
  INITIAL_METRICS,
  FINAL_METRICS,
} from '../constants';
import { cancelBooking, createBooking } from '../services/bookingService';
import { bookingService as apiBookingService } from '@/services/bookingService';
import { queryClient } from '@/api/queryClient';
import { socketManager } from '@/lib/socket';
import { useAuthStore } from '@/store/authStore';
import { clearLocalCartCache } from '@/hooks/queries/useCartQuery';
import type { CartResponse } from '@/types/cart';
import type {
  BookingFlowStatus,
  BookingResult,
  CreateBookingPayload,
  MatchingMetrics,
  MatchingStep,
} from '../types';

export type BookingSheet = 'none' | 'finding' | 'assigned';

// ─── Error Message Mapping ────────────────────────────────────────────────────

function getBookingErrorMessage(errorCode: string, fallback?: string): string {
  const messages: Record<string, string> = {
    BOOKING_CART_EMPTY: 'Your cart is empty. Please add services before booking.',
    BOOKING_ADDRESS_REQUIRED: 'Please select a service address before booking.',
    BOOKING_ADDRESS_NOT_FOUND: 'Your selected address could not be found. Please choose another.',
    BOOKING_ADDRESS_NOT_OWNED: 'This address does not belong to your account.',
    BOOKING_SERVICE_UNAVAILABLE: 'One or more services in your cart are no longer available. Please update your cart.',
    BOOKING_INVALID_SCHEDULE: 'The scheduled time is invalid. Please choose a future date and time.',
    BOOKING_PAYMENT_METHOD_UNSUPPORTED: 'This payment method is not currently supported. Please select Cash on Service.',
    BOOKING_CREATION_FAILED: 'Your booking could not be created. Please try again.',
    NETWORK_ERROR: 'Network connection failed. Please check your internet and try again.',
    TIMEOUT: 'The request timed out. Please try again.',
  };
  return messages[errorCode] ?? fallback ?? 'Something went wrong. Please try again.';
}

export interface UseBookingFlowReturn {
  // Sheet visibility
  activeSheet: BookingSheet;

  // Matching state (Sheet #1)
  matchingSteps: MatchingStep[];
  matchingProgress: number;       // 0–1
  matchingMetrics: MatchingMetrics;
  isCancelling: boolean;

  // Result state (Sheet #2)
  bookingResult: BookingResult | null;

  // Error
  hasError: boolean;
  errorMessage: string;

  // Actions
  confirmBooking: (payload: CreateBookingPayload) => void;
  cancelFlow: () => void;
  closeAssignedSheet: () => void;
  retryFlow: () => void;
}

export function useBookingFlow(): UseBookingFlowReturn {
  const [activeSheet, setActiveSheet]         = useState<BookingSheet>('none');
  const [matchingSteps, setMatchingSteps]     = useState<MatchingStep[]>(MATCHING_STEPS.map(s => ({ ...s })));
  const [matchingProgress, setMatchingProgress] = useState(0);
  const [matchingMetrics, setMatchingMetrics] = useState<MatchingMetrics>(INITIAL_METRICS);
  const [isCancelling, setIsCancelling]       = useState(false);
  const [bookingResult, setBookingResult]     = useState<BookingResult | null>(null);
  const [hasError, setHasError]               = useState(false);
  const [errorMessage, setErrorMessage]       = useState('');

  const user = useAuthStore((s) => s.user);
  const cancelledRef  = useRef(false);
  const payloadRef    = useRef<CreateBookingPayload | null>(null);
  const timersRef     = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ─── Cleanup all pending timers ──────────────────────────────────────────

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // ─── Reset state to initial ───────────────────────────────────────────────

  const resetState = useCallback(() => {
    setMatchingSteps(MATCHING_STEPS.map(s => ({ ...s })));
    setMatchingProgress(0);
    setMatchingMetrics(INITIAL_METRICS);
    setIsCancelling(false);
    setHasError(false);
    setErrorMessage('');
    cancelledRef.current = false;
  }, []);

  // ─── Run the matching animation sequence ─────────────────────────────────

  const runMatchingSequence = useCallback((
    onComplete: () => void,
    onError: (msg: string) => void,
  ) => {
    const totalSteps = MATCHING_STEPS.length;
    let elapsed = 0;

    MATCHING_STEPS.forEach((step, idx) => {
      const startAt = elapsed;
      const duration = STEP_DURATIONS_MS[idx];
      elapsed += duration;

      // Activate step
      const activateTimer = setTimeout(() => {
        if (cancelledRef.current) return;
        setMatchingSteps(prev =>
          prev.map((s, i) => ({
            ...s,
            status: i < idx ? 'done' : i === idx ? 'active' : 'pending',
          }))
        );
        // Update progress
        setMatchingProgress((idx) / totalSteps);

        // Update metrics mid-way
        if (idx === 2) {
          setMatchingMetrics(prev => ({ ...prev, nearbyEngineers: 7, searchRadius: '3.2 km' }));
        }
        if (idx === 3) {
          setMatchingMetrics(prev => ({ ...prev, bestMatchRating: '4.9 ★' }));
        }
      }, startAt);

      // Complete step
      const completeTimer = setTimeout(() => {
        if (cancelledRef.current) return;
        setMatchingSteps(prev =>
          prev.map((s, i) => ({
            ...s,
            status: i <= idx ? 'done' : 'pending',
          }))
        );
        setMatchingProgress((idx + 1) / totalSteps);

        if (idx === totalSteps - 1) {
          setMatchingMetrics(FINAL_METRICS);
          onComplete();
        }
      }, startAt + duration);

      timersRef.current.push(activateTimer, completeTimer);
    });
  }, []);

  // ─── Socket Listener for Booking Assignment & Room Subscription ───────────
  useEffect(() => {
    const targetBookingId = bookingResult?.bookingId;
    if (!targetBookingId) return;

    socketManager.ensureBooking(targetBookingId);
    const socket = socketManager.connect();
    if (!socket) return;

    const debounceTimerRef = { current: null as any };

    const onAssigned = (envelope: any) => {
      const payload = envelope?.data || envelope;
      const assignedBookingId = String(payload?.bookingId || payload?.id || '');
      if (targetBookingId && targetBookingId === assignedBookingId) {
        console.log('[useBookingFlow] Real-time assignment received:', assignedBookingId);

        const techObj = payload.engineer || payload.technician;
        const nameStr = techObj?.name || techObj?.fullName || 'Technician';
        const resolvedPhone =
          payload.engineer?.phone ||
          payload.technician?.phone ||
          techObj?.phone ||
          (techObj?.user ? techObj.user.phone : null) ||
          (payload.technician?.user ? payload.technician.user.phone : null) ||
          null;

        const mappedEngineer = techObj
          ? {
              id: techObj.id,
              name: nameStr,
              avatarInitials: nameStr.slice(0, 2).toUpperCase(),
              avatarColor: '#1565C0',
              photo: techObj.photo || techObj.profilePhoto || null,
              profilePhoto: techObj.profilePhoto || techObj.photo || null,
              phone: resolvedPhone,
              rating: String(techObj.rating || '4.9'),
              experience: techObj.experience || '3+ yrs exp',
              isVerified: true,
              completedJobs: techObj.completedJobs || 42,
              distance: techObj.distance || '2.5 km',
              isTopRated: true,
            }
          : null;

        setBookingResult((prev) => {
          if (!prev) return payload;
          if (
            prev.engineer &&
            mappedEngineer &&
            prev.engineer.id === mappedEngineer.id &&
            prev.status === payload.status
          ) {
            return prev;
          }
          return {
            ...prev,
            ...payload,
            engineer: mappedEngineer || prev.engineer,
          };
        });

        setActiveSheet('assigned');

        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['bookings'] });
          queryClient.invalidateQueries({ queryKey: ['booking', targetBookingId] });
        }, 200);
      }
    };

    socket.on('booking:assigned', onAssigned);
    socket.on('booking:accepted', onAssigned);
    socket.on('booking:status_changed', onAssigned);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      socket.off('booking:assigned', onAssigned);
      socket.off('booking:accepted', onAssigned);
      socket.off('booking:status_changed', onAssigned);
      // Keep active booking room subscription alive across modal dismiss
    };
  }, [bookingResult?.bookingId]);

  // ─── One-time Refetch for Technician Details (No Polling) ─────────────────
  useEffect(() => {
    const bookingId = bookingResult?.bookingId;
    if (!bookingId || activeSheet !== 'assigned') return;

    // If engineer details are already loaded, no extra fetch needed
    if (bookingResult?.engineer?.name || bookingResult?.engineer?.phone) return;

    let isMounted = true;

    const fetchDetailsOnAssigned = async () => {
      try {
        const res = await apiBookingService.getBookingById(bookingId);
        if (!isMounted || !res.ok || !res.data) return;

        const booking = res.data;
        const techObj = (booking as any).technician || (booking as any).engineer;
        if (techObj) {
          const techNameStr = techObj.fullName || techObj.name || 'Technician';
          const fetchedPhone =
            (booking as any).engineer?.phone ||
            (booking as any).technician?.phone ||
            techObj.contact ||
            techObj.phone ||
            (techObj.user ? techObj.user.phone : null) ||
            null;

          const mappedEngineer = {
            id: techObj.id,
            name: techNameStr,
            avatarInitials: techNameStr.slice(0, 2).toUpperCase(),
            avatarColor: '#1565C0',
            photo: techObj.profilePhoto || techObj.photo || null,
            profilePhoto: techObj.profilePhoto || techObj.photo || null,
            phone: fetchedPhone,
            rating: String(techObj.rating || '4.9'),
            experience: techObj.experience || '3+ yrs exp',
            isVerified: true,
            completedJobs: techObj.completedJobs || 42,
            distance: techObj.distance || '2.5 km',
            isTopRated: true,
          };

          setBookingResult((prev) =>
            prev
              ? {
                  ...prev,
                  engineer: mappedEngineer,
                  otp: booking.otp ?? prev.otp,
                }
              : prev,
          );
        }
      } catch {
        // Silent catch
      }
    };

    fetchDetailsOnAssigned();

    return () => {
      isMounted = false;
    };
  }, [bookingResult?.bookingId, activeSheet]);

  // ─── Confirm booking — entry point ───────────────────────────────────────

  const confirmBooking = useCallback((payload: CreateBookingPayload) => {
    clearTimers();
    resetState();
    payloadRef.current = payload;
    cancelledRef.current = false;

    setActiveSheet('finding');

    let backendDone = false;

    const checkAndTransition = () => {
      if (cancelledRef.current) return;
      if (backendDone) {
        clearTimers();
        setMatchingSteps((prev) => prev.map((s) => ({ ...s, status: 'done' })));
        setMatchingProgress(1);
        setMatchingMetrics(FINAL_METRICS);
        setActiveSheet('assigned');
      }
    };

    // 1. Kick off UI animation sequence
    runMatchingSequence(
      () => {
        checkAndTransition();
      },
      (errorMsg) => {
        setHasError(true);
        setErrorMessage(errorMsg);
        setActiveSheet('none');
      },
    );

    // 2. Call backend API concurrently
    createBooking(payload)
      .then((result) => {
        if (cancelledRef.current) return;
        backendDone = true;
        setBookingResult(result);

        // Atomically reset cart cache to clean empty state (prevents stale placeholder resurrection)
        clearLocalCartCache();

        const emptyCart: CartResponse = {
          id: '',
          cartId: '',
          status: 'ACTIVE',
          currency: 'INR',
          version: 1,
          lastActivityAt: new Date().toISOString(),
          items: [],
          itemCount: 0,
          appliedCoupon: null,
          summary: {
            subtotal: 0,
            discount: 0,
            taxableAmount: 0,
            tax: 0,
            platformFee: 0,
            total: 0,
          },
        };

        const cartQueryKey = user?.id ? ['cart', user.id] : ['cart', 'guest'];
        const bookingsQueryKey = user?.id ? ['bookings', user.id] : ['bookings'];
        queryClient.setQueryData(cartQueryKey, emptyCart);
        queryClient.invalidateQueries({ queryKey: cartQueryKey });
        queryClient.invalidateQueries({ queryKey: bookingsQueryKey });

        checkAndTransition();
      })
      .catch((err: any) => {
        if (cancelledRef.current) return;
        clearTimers();
        const errorCode = err?.errorCode || err?.code || 'BOOKING_CREATION_FAILED';
        const mappedMsg = getBookingErrorMessage(
          errorCode,
          err?.message ?? 'Failed to create booking',
        );
        setHasError(true);
        setErrorMessage(mappedMsg);
        setActiveSheet('none');
      });
  }, [clearTimers, resetState, runMatchingSequence]);

  // ─── Cancel flow ─────────────────────────────────────────────────────────

  const cancelFlow = useCallback(async () => {
    cancelledRef.current = true;
    clearTimers();
    setIsCancelling(true);

    if (bookingResult?.bookingId) {
      try {
        await cancelBooking(bookingResult.bookingId);
      } catch {
        // Continue cleanup even if server cancel fails
      }
    }

    resetState();
    setActiveSheet('none');
  }, [clearTimers, bookingResult, resetState]);

  // ─── Close assigned sheet ────────────────────────────────────────────────

  const closeAssignedSheet = useCallback(() => {
    setActiveSheet('none');
    resetState();
  }, [resetState]);

  // ─── Retry flow ──────────────────────────────────────────────────────────

  const retryFlow = useCallback(() => {
    if (payloadRef.current) {
      confirmBooking(payloadRef.current);
    }
  }, [confirmBooking]);

  return {
    activeSheet,
    matchingSteps,
    matchingProgress,
    matchingMetrics,
    isCancelling,
    bookingResult,
    hasError,
    errorMessage,
    confirmBooking,
    cancelFlow,
    closeAssignedSheet,
    retryFlow,
  };
}
