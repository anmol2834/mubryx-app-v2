import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const STORE_KEY = 'mubryx_pending_review_state';
const DISMISSED_KEY = 'mubryx_dismissed_reviews';
const LEGACY_USER_DISMISSED_MODAL_KEY = 'mubryx_user_dismissed_modal_ids';

export interface PendingReviewBooking {
  bookingId: string;
  bookingNumber?: string;
  serviceTitle?: string;
  technicianName?: string;
  technicianPhoto?: string | null;
}

interface CompulsoryReviewState {
  pendingBooking: PendingReviewBooking | null;
  isModalVisible: boolean;
  revealedHappyCode: string | null;
  dismissedBookingIds: string[];
  sessionDismissedBookingIds: string[];
  dismissedModalBookingIds: string[];
  setPendingReview: (
    booking: PendingReviewBooking,
    autoOpen?: boolean,
    forceOpen?: boolean
  ) => Promise<void>;
  setHappyCodeRevealed: (happyCode: string) => Promise<void>;
  dismissModal: () => Promise<void>;
  openModal: (booking?: PendingReviewBooking) => void;
  clearPendingReview: () => Promise<void>;
  hydrateStore: () => Promise<void>;
}

export const useCompulsoryReviewStore = create<CompulsoryReviewState>((set, get) => ({
  pendingBooking: null,
  isModalVisible: false,
  revealedHappyCode: null,
  dismissedBookingIds: [],
  sessionDismissedBookingIds: [],
  get dismissedModalBookingIds() {
    return this.sessionDismissedBookingIds;
  },

  setPendingReview: async (
    booking: PendingReviewBooking,
    autoOpen = true,
    forceOpen = false
  ) => {
    const current = get();

    // If user already completed review and dismissed for this booking, don't reopen
    if (current.dismissedBookingIds.includes(booking.bookingId)) {
      return;
    }

    // If happy code is already revealed for this booking, preserve it
    if (current.pendingBooking?.bookingId === booking.bookingId && current.revealedHappyCode) {
      set({
        pendingBooking: { ...current.pendingBooking, ...booking },
        isModalVisible: autoOpen ? true : current.isModalVisible,
      });
      return;
    }

    // When forceOpen is true (e.g. technician clicks Resend Review Notification or new socket event):
    // Clear session dismissal for this booking so the modal ALWAYS pops up immediately!
    let updatedSessionDismissed = current.sessionDismissedBookingIds;
    if (forceOpen) {
      updatedSessionDismissed = updatedSessionDismissed.filter((id) => id !== booking.bookingId);
    }

    const isSessionDismissed = updatedSessionDismissed.includes(booking.bookingId);
    const shouldOpenModal = forceOpen || (autoOpen && !isSessionDismissed);

    set({
      pendingBooking: booking,
      isModalVisible: shouldOpenModal,
      sessionDismissedBookingIds: updatedSessionDismissed,
      dismissedModalBookingIds: updatedSessionDismissed,
      revealedHappyCode: null,
    });

    try {
      await SecureStore.setItemAsync(
        STORE_KEY,
        JSON.stringify({ booking, revealedHappyCode: null }),
      );
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to save state to SecureStore', e);
    }
  },

  openModal: (booking?: PendingReviewBooking) => {
    const current = get();
    const targetBooking = booking || current.pendingBooking;
    if (!targetBooking) return;

    // Remove from session-dismissed IDs since user explicitly opened it
    const updated = current.sessionDismissedBookingIds.filter(
      (id) => id !== targetBooking.bookingId,
    );

    set({
      pendingBooking: targetBooking,
      isModalVisible: true,
      sessionDismissedBookingIds: updated,
      dismissedModalBookingIds: updated,
    });
  },

  dismissModal: async () => {
    const current = get();
    const bookingId = current.pendingBooking?.bookingId;
    const updated = bookingId
      ? Array.from(new Set([...current.sessionDismissedBookingIds, bookingId]))
      : current.sessionDismissedBookingIds;

    // Close modal for current session, but KEEP pendingBooking so customer track screen shows persistent banner.
    // Happy Code is NEVER revealed on dismiss!
    set({
      isModalVisible: false,
      sessionDismissedBookingIds: updated,
      dismissedModalBookingIds: updated,
    });

    // Delete any legacy persistent dismissal key so future cold boots/restarts always present the modal
    SecureStore.deleteItemAsync(LEGACY_USER_DISMISSED_MODAL_KEY).catch(() => {});
  },

  setHappyCodeRevealed: async (happyCode: string) => {
    set({
      revealedHappyCode: happyCode,
      isModalVisible: true,
    });
    const current = get().pendingBooking;
    try {
      await SecureStore.setItemAsync(
        STORE_KEY,
        JSON.stringify({ booking: current, revealedHappyCode: happyCode }),
      );
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to update Happy Code in SecureStore', e);
    }
  },

  clearPendingReview: async () => {
    const current = get();
    const updatedDismissed = current.pendingBooking?.bookingId
      ? Array.from(new Set([...current.dismissedBookingIds, current.pendingBooking.bookingId]))
      : current.dismissedBookingIds;

    set({
      pendingBooking: null,
      isModalVisible: false,
      revealedHappyCode: null,
      dismissedBookingIds: updatedDismissed,
      sessionDismissedBookingIds: [],
      dismissedModalBookingIds: [],
    });

    try {
      await SecureStore.deleteItemAsync(STORE_KEY);
      await SecureStore.setItemAsync(DISMISSED_KEY, JSON.stringify(updatedDismissed));
      await SecureStore.deleteItemAsync(LEGACY_USER_DISMISSED_MODAL_KEY);
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to clear SecureStore', e);
    }
  },

  hydrateStore: async () => {
    try {
      // Purge any legacy persistent modal dismissals so cold starts always show pending reviews
      SecureStore.deleteItemAsync(LEGACY_USER_DISMISSED_MODAL_KEY).catch(() => {});

      const [storedDismissed, stored] = await Promise.all([
        SecureStore.getItemAsync(DISMISSED_KEY),
        SecureStore.getItemAsync(STORE_KEY),
      ]);

      let dismissed: string[] = [];
      if (storedDismissed) {
        try {
          dismissed = JSON.parse(storedDismissed);
        } catch {
          dismissed = [];
        }
      }

      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.booking?.bookingId) {
          const bId = parsed.booking.bookingId;
          if (!dismissed.includes(bId)) {
            // Fresh launch / app restart: ALWAYS open modal if review is pending!
            set({
              pendingBooking: parsed.booking,
              revealedHappyCode: parsed.revealedHappyCode || null,
              isModalVisible: true, // Always show modal on fresh app launch / restart until reviewed or cut
              dismissedBookingIds: dismissed,
              sessionDismissedBookingIds: [],
              dismissedModalBookingIds: [],
            });
            return;
          }
        }
      }

      set({
        dismissedBookingIds: dismissed,
        sessionDismissedBookingIds: [],
        dismissedModalBookingIds: [],
      });
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to hydrate state', e);
    }
  },
}));
