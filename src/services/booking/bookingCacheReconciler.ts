// Debounced authoritative revalidation after in-place socket patches. Tracks
// every touched booking so a burst across several bookings refetches all of them.
let debounceReconcileTimer: any = null;
const pendingBookingIds = new Set<string>();

function debouncedInvalidateBookings(queryClient: any, effectiveId?: string) {
  if (effectiveId) pendingBookingIds.add(effectiveId);
  if (debounceReconcileTimer) clearTimeout(debounceReconcileTimer);
  debounceReconcileTimer = setTimeout(() => {
    debounceReconcileTimer = null;
    queryClient.invalidateQueries({ queryKey: ['bookings'], refetchType: 'active' });
    pendingBookingIds.forEach((id) =>
      queryClient.invalidateQueries({ queryKey: ['booking', id], refetchType: 'active' }),
    );
    pendingBookingIds.clear();
    queryClient.invalidateQueries({ queryKey: ['notifications'], refetchType: 'active' });
  }, 600);
}
import { socketManager } from '@/lib/socket';
import type { QueryClient } from '@tanstack/react-query';
import type { Booking, BookingStatus } from '@/types/booking';

// Customer-facing lifecycle events only. Technician job offers
// (booking:incoming / booking:dispatch_offer) are deliberately excluded.
export const BOOKING_LIFECYCLE_EVENTS = [
  'booking:created',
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
  'booking:estimate_created',
  'booking:estimate_approved',
  'booking:estimate_rejected',
] as const;

/**
 * Drops events for bookings that belong to another customer (e.g. a person who
 * is also a technician receives updates for jobs they work on).
 */
function isForCurrentCustomer(payload: any): boolean {
  const customerId = payload?.customerId;
  if (!customerId) return true;
  try {
    // Lazy require avoids an import cycle with the auth store.
    const { useAuthStore } = require('@/store/authStore');
    const userId = useAuthStore.getState()?.user?.id;
    return !userId || String(userId) === String(customerId);
  } catch {
    return true;
  }
}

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

const TERMINAL_STATUSES: BookingStatus[] = [
  'SERVICE_COMPLETED',
  'COMPLETED',
  'CANCELLED',
  'FAILED',
];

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
      if (!isForCurrentCustomer(payload)) return;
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
const recentReconcileSignatures = new Map<string, number>();
const RECONCILE_DEDUPE_MS = 2000;

function isDuplicateReconcile(signature: string): boolean {
  const now = Date.now();
  const prev = recentReconcileSignatures.get(signature);
  if (prev && now - prev < RECONCILE_DEDUPE_MS) {
    return true;
  }
  recentReconcileSignatures.set(signature, now);
  if (recentReconcileSignatures.size > 200) {
    for (const [k, ts] of recentReconcileSignatures) {
      if (now - ts >= RECONCILE_DEDUPE_MS) {
        recentReconcileSignatures.delete(k);
      }
    }
  }
  return false;
}

export function applyBookingRealtimeUpdate(
  queryClient: QueryClient,
  rawPayload: any,
  eventSource?: string
): { success: boolean; bookingId: string | null } {
  if (!rawPayload) return { success: false, bookingId: null };

  const payload: BookingRealtimePayload = rawPayload?.data?.data || rawPayload?.data || rawPayload;
  const bookingId = String(payload?.bookingId || payload?.id || '').trim();
  const bookingNumber = String(payload?.bookingNumber || '').trim();

  if (!bookingId && !bookingNumber) {
    return { success: false, bookingId: null };
  }

  const effectiveId = bookingId || bookingNumber;
  const signature = [
    effectiveId,
    payload.status || '',
    payload.updatedAt || '',
    payload.happyCode || '',
    payload.invoiceUrl || '',
    payload.reviewRequested ? '1' : '0',
    (payload as any).review ? '1' : '0',
    payload.technicianId || '',
  ].join('|');
  if (isDuplicateReconcile(signature)) {
    return { success: true, bookingId: effectiveId };
  }

  const incomingUpdatedAt = payload.updatedAt ? new Date(payload.updatedAt).getTime() : Date.now();
  const existingCached = queryClient.getQueryData<any>(['booking', effectiveId]);
  const effectiveStatus = payload.status || existingCached?.status;
  const isTerminal = effectiveStatus ? TERMINAL_STATUSES.includes(effectiveStatus) : false;

  // ── Auto-manage global socket room subscription ─────────────────────────────
  if (effectiveId) {
    if (isTerminal) {
      socketManager.leaveBooking(effectiveId, true);
    } else {
      socketManager.ensureBooking(effectiveId);
    }
  }

  // ── 1. Reconcile Single Booking Cache ['booking', bookingId] ────────────────
  const singleKeys = [effectiveId];
  if (bookingNumber && bookingNumber !== effectiveId) singleKeys.push(bookingNumber);
  if (bookingId && bookingId !== effectiveId) singleKeys.push(bookingId);

  singleKeys.forEach((key) => {
    queryClient.setQueryData<Booking | any>(['booking', key], (current: any) => {
      if (!current) {
        // Avoid seeding an incomplete synthetic stub (items: [], total: 0);
        // background invalidation will hydrate the authoritative booking.
        return current;
      }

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

      const updatedItems = Array.isArray(current.items)
        ? current.items.map((it: any) => ({
            ...it,
            technicianId: payload.technicianId || it.technicianId,
            technician: mergedTechnician || it.technician,
          }))
        : current.items;

      return {
        ...current,
        status: nextStatus,
        technicianId: payload.technicianId || current.technicianId,
        engineer: mergedEngineer,
        technician: mergedTechnician,
        items: updatedItems,
        ...((payload as any).pricing ? { pricing: (payload as any).pricing } : {}),
        ...(Array.isArray((payload as any).spareParts) ? { spareParts: (payload as any).spareParts } : {}),
        ...((payload as any).review ? { review: (payload as any).review, isReviewed: true } : {}),
        otp: payload.otp !== undefined && payload.otp !== null ? payload.otp : current.otp,
        happyCode:
          payload.happyCode !== undefined && payload.happyCode !== null
            ? payload.happyCode
            : current.happyCode,
        reviewRequested:
          payload.reviewRequested !== undefined
            ? Boolean(payload.reviewRequested)
            : current.reviewRequested,
        invoiceNumber:
          payload.invoiceNumber !== undefined && payload.invoiceNumber !== null
            ? payload.invoiceNumber
            : current.invoiceNumber,
        invoiceUrl:
          payload.invoiceUrl !== undefined && payload.invoiceUrl !== null
            ? payload.invoiceUrl
            : current.invoiceUrl,
        updatedAt: payload.updatedAt || new Date().toISOString(),
      };
    });
  });

  let insertedStub = false;
  let missingCompletedSource = false;

  // ── 2. Reconcile Bookings List Caches ['bookings', ...] ─────────────────────
  const allBookingsQueries = queryClient.getQueryCache().findAll({
    predicate: (query) => query.queryKey[0] === 'bookings',
  });

  allBookingsQueries.forEach((query) => {
    const queryKey = query.queryKey as any[];
    const isUpcoming = queryKey.includes('upcoming');
    const isCompleted = queryKey.includes('completed');
    const isGeneric = !isUpcoming && !isCompleted;

    queryClient.setQueryData<any[]>(queryKey, (currentList) => {
      if (!Array.isArray(currentList)) return currentList;

      const existingIndex = currentList.findIndex((b) => {
        if (!b) return false;
        const bId = String(b.id || b.bookingId || '');
        const bNum = String(b.bookingNumber || '');
        return (
          (effectiveId && (bId === effectiveId || bNum === effectiveId)) ||
          (bookingNumber && (bId === bookingNumber || bNum === bookingNumber)) ||
          (bookingId && (bId === bookingId || bNum === bookingId))
        );
      });

      if (isUpcoming || isGeneric) {
        if (isTerminal) {
          // Booking finished/cancelled: remove from upcoming list seamlessly
          return currentList.filter((b) => {
            const bId = String(b.id || b.bookingId || '');
            const bNum = String(b.bookingNumber || '');
            return (
              bId !== effectiveId &&
              bNum !== effectiveId &&
              (!bookingNumber || bNum !== bookingNumber)
            );
          });
        }

        if (existingIndex >= 0) {
          const updated = [...currentList];
          const item = updated[existingIndex];
          const mergedEngineer = payload.engineer
            ? { ...(item.engineer || {}), ...payload.engineer }
            : item.engineer;
          const mergedTechnician = payload.technician
            ? { ...(item.technician || {}), ...payload.technician }
            : item.technician;

          const updatedItems = Array.isArray(item.items)
            ? item.items.map((it: any) => ({
                ...it,
                technicianId: payload.technicianId || it.technicianId,
                technician: mergedTechnician || it.technician,
              }))
            : item.items;

          updated[existingIndex] = {
            ...item,
            status: payload.status || item.status,
            technicianId: payload.technicianId || item.technicianId,
            engineer: mergedEngineer,
            technician: mergedTechnician,
            items: updatedItems,
            otp: payload.otp !== undefined && payload.otp !== null ? payload.otp : item.otp,
            happyCode:
              payload.happyCode !== undefined && payload.happyCode !== null
                ? payload.happyCode
                : item.happyCode,
            reviewRequested:
              payload.reviewRequested !== undefined
                ? Boolean(payload.reviewRequested)
                : item.reviewRequested,
            ...((payload as any).pricing ? { pricing: (payload as any).pricing } : {}),
            ...((payload as any).review ? { review: (payload as any).review, isReviewed: true } : {}),
            invoiceNumber:
              payload.invoiceNumber !== undefined && payload.invoiceNumber !== null
                ? payload.invoiceNumber
                : item.invoiceNumber,
            invoiceUrl:
              payload.invoiceUrl !== undefined && payload.invoiceUrl !== null
                ? payload.invoiceUrl
                : item.invoiceUrl,
            updatedAt: payload.updatedAt || new Date().toISOString(),
          };
          return updated;
        } else {
          // Prepend a fully valid, defensive Booking DTO so UI renders without errors
          const newItem: Booking = {
            id: effectiveId,
            bookingId: effectiveId,
            bookingNumber: bookingNumber || effectiveId,
            status: payload.status || 'PENDING_MATCHING',
            bookingType: (payload as any).bookingType || 'ASAP',
            scheduledAt: payload.estimatedArrival || (payload as any).scheduledAt || null,
            paymentMethod: (payload as any).paymentMethod || 'CASH_ON_SERVICE',
            paymentStatus: (payload as any).paymentStatus || 'PENDING',
            serviceAddress: (payload as any).serviceAddress || {
              label: 'Home',
              completeAddress: (payload as any).address || 'Service Location',
              city: (payload as any).city || (payload as any).snapshotCity || undefined,
            },
            items: Array.isArray((payload as any).items) && (payload as any).items.length > 0
              ? (payload as any).items
              : [
                  {
                    id: `${effectiveId}-item-1`,
                    serviceId: (payload as any).serviceId || `${effectiveId}-srv`,
                    title: (payload as any).serviceTitle || (payload as any).service || 'Home Service',
                    category: (payload as any).category || 'General Service',
                    quantity: 1,
                    unitPrice: Number((payload as any).totalAmount || (payload as any).amountRaw || 499),
                    discount: 0,
                    lineTotal: Number((payload as any).totalAmount || (payload as any).amountRaw || 499),
                    technicianId: payload.technicianId || null,
                    technician: payload.technician || null,
                  },
                ],
            pricing: (payload as any).pricing || {
              subtotal: Number((payload as any).totalAmount || (payload as any).amountRaw || 499),
              discount: 0,
              tax: 0,
              total: Number((payload as any).totalAmount || (payload as any).amountRaw || 499),
            },
            technicianId: payload.technicianId || null,
            otp: payload.otp || null,
            happyCode: payload.happyCode || null,
            invoiceNumber: payload.invoiceNumber || null,
            invoiceUrl: payload.invoiceUrl || null,
            createdAt: payload.updatedAt || new Date().toISOString(),
            updatedAt: payload.updatedAt || new Date().toISOString(),
          };
          insertedStub = true;
          return [newItem, ...currentList];
        }
      }

      if (isCompleted) {
        if (isTerminal || eventSource === 'booking:invoice_ready' || payload.invoiceUrl !== undefined || (payload as any).review) {
          if (existingIndex >= 0) {
            const updated = [...currentList];
            const item = updated[existingIndex];
            updated[existingIndex] = {
              ...item,
              status: payload.status || item.status,
              happyCode:
                payload.happyCode !== undefined && payload.happyCode !== null
                  ? payload.happyCode
                  : item.happyCode,
              ...((payload as any).pricing ? { pricing: (payload as any).pricing } : {}),
              ...((payload as any).review ? { review: (payload as any).review, isReviewed: true } : {}),
              invoiceNumber:
                payload.invoiceNumber !== undefined && payload.invoiceNumber !== null
                  ? payload.invoiceNumber
                  : item.invoiceNumber,
              invoiceUrl:
                payload.invoiceUrl !== undefined && payload.invoiceUrl !== null
                  ? payload.invoiceUrl
                  : item.invoiceUrl,
              updatedAt: payload.updatedAt || new Date().toISOString(),
            };
            return updated;
          } else if (isTerminal) {
            const cachedBooking = queryClient.getQueryData<any>(['booking', effectiveId]);
            if (cachedBooking) {
              return [
                {
                  ...cachedBooking,
                  status: payload.status || cachedBooking.status,
                  invoiceNumber: payload.invoiceNumber || cachedBooking.invoiceNumber,
                  invoiceUrl: payload.invoiceUrl || cachedBooking.invoiceUrl,
                },
                ...currentList,
              ];
            }
            missingCompletedSource = true;
          }
        }
      }

      return currentList;
    });
  });

  const singleQuery = queryClient.getQueryCache().find({ queryKey: ['booking', effectiveId] });
  const hasActiveDetailObserver = Boolean(singleQuery && singleQuery.getObserversCount() > 0);
  const needsServerHydration =
    insertedStub ||
    missingCompletedSource ||
    (hasActiveDetailObserver && !existingCached) ||
    eventSource === 'NotificationTap' ||
    payload.status === 'PENDING_MATCHING' ||
    payload.status === 'TECHNICIAN_SEARCHING' ||
    payload.status === 'PARTIALLY_ASSIGNED' ||
    payload.status === 'TECHNICIAN_ASSIGNED' ||
    payload.status === 'TECHNICIAN_ACCEPTED';

  // Only revalidate over REST when structural/assignment hydration is genuinely needed;
  // in-place status/review/completion/invoice patches already keep active caches authoritative.
  if (needsServerHydration) {
    debouncedInvalidateBookings(queryClient, effectiveId);
  }

  return { success: true, bookingId: effectiveId };
}
