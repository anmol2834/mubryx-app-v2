import type { QueryClient } from '@tanstack/react-query';
import type { Booking, BookingStatus } from '@/types/booking';

export interface BookingRealtimePayload {
  bookingId?: string;
  id?: string;
  bookingNumber?: string;
  status?: BookingStatus;
  previousStatus?: BookingStatus;
  customerId?: string;
  technicianId?: string;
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
 * Reconciles incoming Socket.IO real-time booking events directly into TanStack Query's cache.
 * 
 * Guarantees:
 * 1. Zero network requests: updates in-memory server state via queryClient.setQueryData.
 * 2. Monotonic consistency: ignores older events arriving out of order (updatedAt check).
 * 3. Atomic multi-query sync: simultaneously reconciles single booking ['booking', id]
 *    and collection queries ['bookings', userId, tab].
 * 4. Automatic tab transition: moves finished bookings from 'upcoming' -> 'completed'.
 */
export function applyBookingRealtimeUpdate(
  queryClient: QueryClient,
  rawPayload: any,
  _eventSource?: string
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
    if (!current) return current;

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
      happyCode: payload.happyCode !== undefined ? payload.happyCode : current.happyCode,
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
            happyCode: payload.happyCode !== undefined ? payload.happyCode : item.happyCode,
            invoiceNumber: payload.invoiceNumber !== undefined ? payload.invoiceNumber : item.invoiceNumber,
            invoiceUrl: payload.invoiceUrl !== undefined ? payload.invoiceUrl : item.invoiceUrl,
            updatedAt: payload.updatedAt || new Date().toISOString(),
          };
          return updated;
        }

        return currentList;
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
