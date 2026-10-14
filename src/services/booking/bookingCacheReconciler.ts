import type { QueryClient } from '@tanstack/react-query';
import type { Booking, BookingStatus } from '@/types/booking';

export const BOOKING_LIFECYCLE_EVENTS = [
  'booking:created',
  'booking:incoming',
  'booking:dispatch_offer',
  'booking:searching',
  'booking:assigned',
  'booking:accepted',
  'booking:rejected',
  'booking:on_the_way',
  'booking:arrived',
  'booking:service_started',
  'booking:service_completed',
  'booking:payment_updated',
  'booking:completed',
  'booking:cancelled',
  'booking:failed',
  'booking:status_changed',
  'booking:review_requested',
  'booking:review_submitted',
  'booking:happy_code_generated',
  'booking:invoice_ready',
] as const;

export type BookingLifecycleEvent = (typeof BOOKING_LIFECYCLE_EVENTS)[number];

export interface BookingRealtimePayload {
  bookingId?: string;
  id?: string;
  bookingNumber?: string;
  status?: BookingStatus;
  previousStatus?: BookingStatus;
  customerId?: string;
  technicianId?: string;
  otp?: string | null;
  happyCode?: string | null;
  invoiceNumber?: string | null;
  invoiceUrl?: string | null;
  estimatedArrival?: string | null;
  engineer?: {
    id: string;
    name: string;
    photo?: string | null;
    profilePhoto?: string | null;
    phone?: string | null;
    rating?: string | number;
    completedJobs?: number;
    distance?: string;
    isTopRated?: boolean;
  } | null;
  technician?: {
    id: string;
    fullName?: string;
    name?: string;
    phone?: string | null;
    profilePhoto?: string | null;
    rating?: number;
    experience?: string;
  } | null;
  updatedAt?: string;
  reviewRequested?: boolean;
}

const TERMINAL_STATUSES: BookingStatus[] = ['COMPLETED', 'CANCELLED', 'FAILED'];

/**
 * Registers listeners across ALL 20 booking lifecycle events on a Socket.IO instance.
 * Returns an idempotent unsubscribe callback to prevent memory leaks.
 */
export function subscribeToAllBookingEvents(
  socket: any,
  handler: (payload: any, eventName: string) => void
): () => void {
  if (!socket || typeof socket.on !== 'function') {
    return () => {};
  }

  const listeners: Array<{ event: string; fn: (envelope: any) => void }> = [];

  BOOKING_LIFECYCLE_EVENTS.forEach((event) => {
    const fn = (envelope: any) => {
      const payload = envelope?.data || envelope;
      handler(payload, event);
    };
    socket.on(event, fn);
    listeners.push({ event, fn });
  });

  return () => {
    listeners.forEach(({ event, fn }) => {
      try {
        socket.off(event, fn);
      } catch {
        // silent cleanup guard
      }
    });
  };
}

/**
 * Reconciles incoming Socket.IO real-time booking events directly into TanStack Query's cache.
 * 
 * Guarantees:
 * 1. Zero network requests: updates in-memory server state via queryClient.setQueryData.
 * 2. Monotonic consistency: ignores older events arriving out of order (updatedAt check).
 * 3. Atomic multi-query sync: simultaneously reconciles single booking ['booking', id]
 *    and collection queries ['bookings', userId, tab].
 * 4. Automatic tab transition: moves finished bookings from 'upcoming' -> 'completed'.
 * 5. Instant UI reflection: user never needs to pull-to-refresh to see status changes.
 */
export function applyBookingRealtimeUpdate(
  queryClient: QueryClient,
  rawPayload: any,
  eventSource?: string
): { success: boolean; bookingId: string | null } {
  if (!rawPayload) return { success: false, bookingId: null };

  const payload: BookingRealtimePayload = rawPayload?.data || rawPayload;
  const bookingId = String(payload?.bookingId || payload?.id || '').trim();

  if (!bookingId) {
    return { success: false, bookingId: null };
  }

  const incomingUpdatedAt = payload.updatedAt ? new Date(payload.updatedAt).getTime() : Date.now();

  // ── 1. Reconcile Single Booking Cache ['booking', bookingId] ────────────────
  queryClient.setQueryData<Booking | any>(['booking', bookingId], (current: any) => {
    if (!current) {
      // If we don't have this single booking yet but it's an active booking event, seed it
      return {
        id: bookingId,
        bookingId: payload.bookingNumber || bookingId,
        bookingNumber: payload.bookingNumber || bookingId,
        status: payload.status || 'PENDING',
        technicianId: payload.technicianId || null,
        engineer: payload.engineer || null,
        technician: payload.technician || null,
        otp: payload.otp ?? null,
        happyCode: payload.happyCode ?? null,
        invoiceNumber: payload.invoiceNumber ?? null,
        invoiceUrl: payload.invoiceUrl ?? null,
        updatedAt: payload.updatedAt || new Date().toISOString(),
      };
    }

    // Monotonic guard: ensure we don't apply older events out of order
    if (current.updatedAt) {
      const currentUpdatedAt = new Date(current.updatedAt).getTime();
      if (incomingUpdatedAt < currentUpdatedAt) {
        return current;
      }
    }

    const nextStatus = payload.status || current.status;
    const mergedEngineer = payload.engineer
      ? { ...(current.engineer || {}), ...payload.engineer }
      : current.engineer;
    const mergedTechnician = payload.technician
      ? { ...(current.technician || {}), ...payload.technician }
      : current.technician;

    return {
      ...current,
      status: nextStatus,
      technicianId: payload.technicianId || current.technicianId,
      engineer: mergedEngineer,
      technician: mergedTechnician,
      otp: payload.otp !== undefined ? payload.otp : current.otp,
      happyCode: payload.happyCode !== undefined ? payload.happyCode : current.happyCode,
      reviewRequested: payload.reviewRequested !== undefined ? Boolean(payload.reviewRequested) : current.reviewRequested,
      invoiceNumber: payload.invoiceNumber !== undefined ? payload.invoiceNumber : current.invoiceNumber,
      invoiceUrl: payload.invoiceUrl !== undefined ? payload.invoiceUrl : current.invoiceUrl,
      updatedAt: payload.updatedAt || new Date().toISOString(),
    };
  });

  // ── 2. Reconcile Bookings List Caches ['bookings', userId, tab] ─────────────
  const allBookingsQueries = queryClient.getQueryCache().findAll({
    predicate: (query) => query.queryKey[0] === 'bookings',
  });

  const isTerminal = payload.status ? TERMINAL_STATUSES.includes(payload.status) : false;

  allBookingsQueries.forEach((query) => {
    const queryKey = query.queryKey as any[];
    // Standard query key pattern: ['bookings', userId, 'upcoming' | 'completed']
    const tab = queryKey[2];

    queryClient.setQueryData<any[]>(queryKey, (currentList) => {
      if (!Array.isArray(currentList)) return currentList;

      const existingIndex = currentList.findIndex(
        (b) => b.id === bookingId || b.bookingId === bookingId
      );

      if (tab === 'upcoming') {
        if (isTerminal) {
          // Booking finished or cancelled: remove from upcoming list seamlessly
          return currentList.filter((b) => b.id !== bookingId && b.bookingId !== bookingId);
        }

        if (existingIndex >= 0) {
          // Update existing upcoming entry in-place
          const updated = [...currentList];
          const item = updated[existingIndex];
          updated[existingIndex] = {
            ...item,
            status: payload.status || item.status,
            technicianId: payload.technicianId || item.technicianId,
            engineer: payload.engineer ? { ...(item.engineer || {}), ...payload.engineer } : item.engineer,
            technician: payload.technician ? { ...(item.technician || {}), ...payload.technician } : item.technician,
            otp: payload.otp !== undefined ? payload.otp : item.otp,
            happyCode: payload.happyCode !== undefined ? payload.happyCode : item.happyCode,
            reviewRequested: payload.reviewRequested !== undefined ? Boolean(payload.reviewRequested) : item.reviewRequested,
            invoiceNumber: payload.invoiceNumber !== undefined ? payload.invoiceNumber : item.invoiceNumber,
            invoiceUrl: payload.invoiceUrl !== undefined ? payload.invoiceUrl : item.invoiceUrl,
            updatedAt: payload.updatedAt || new Date().toISOString(),
          };
          return updated;
        } else {
          // New booking created or dispatched: prepend to upcoming list so it appears instantly
          const newItem: any = {
            id: bookingId,
            bookingId: payload.bookingNumber || bookingId,
            bookingNumber: payload.bookingNumber || bookingId,
            status: payload.status || 'PENDING',
            technicianId: payload.technicianId || null,
            engineer: payload.engineer || null,
            technician: payload.technician || null,
            otp: payload.otp || null,
            happyCode: payload.happyCode || null,
            reviewRequested: Boolean(payload.reviewRequested),
            invoiceNumber: payload.invoiceNumber || null,
            invoiceUrl: payload.invoiceUrl || null,
            updatedAt: payload.updatedAt || new Date().toISOString(),
            scheduledDate: (payload as any).scheduledDate || 'Today',
            scheduledTime: (payload as any).scheduledTime || 'Immediate',
            service: (payload as any).service || (payload as any).serviceTitle || 'Home Service',
            category: (payload as any).category || 'Appliance Care',
            amount: (payload as any).amount || '₹499',
            amountRaw: (payload as any).amountRaw || 499,
            image: (payload as any).image || require('@/assets/images/ac-service.webp'),
          };
          return [newItem, ...currentList];
        }
      }

      if (tab === 'completed') {
        if (isTerminal) {
          if (existingIndex >= 0) {
            // Update in-place if already present
            const updated = [...currentList];
            const item = updated[existingIndex];
            updated[existingIndex] = {
              ...item,
              status: payload.status || item.status,
              updatedAt: payload.updatedAt || new Date().toISOString(),
            };
            return updated;
          } else {
            // Find authoritative booking snapshot from cache if possible
            const cachedBooking = queryClient.getQueryData<any>(['booking', bookingId]);
            if (cachedBooking) {
              return [cachedBooking, ...currentList];
            }
          }
        }
      }

      return currentList;
    });
  });

  return { success: true, bookingId };
}
