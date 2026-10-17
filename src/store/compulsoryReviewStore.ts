import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const STORE_KEY = 'mubryx_pending_review_state';
const DISMISSED_KEY = 'mubryx_dismissed_reviews';
const USER_DISMISSED_MODAL_KEY = 'mubryx_user_dismissed_modal_ids';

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
  dismissedModalBookingIds: string[];
  setPendingReview: (booking: PendingReviewBooking, autoOpen?: boolean) => Promise<void>;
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
  dismissedModalBookingIds: [],

  setPendingReview: async (booking: PendingReviewBooking, autoOpen = true) => {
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

    // Check if user manually dismissed the modal for this booking
    const isUserDismissed = current.dismissedModalBookingIds.includes(booking.bookingId);
    const shouldOpenModal = autoOpen && !isUserDismissed;

    set({
      pendingBooking: booking,
      isModalVisible: shouldOpenModal,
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

    // Remove from dismissed modal IDs since user explicitly opened it
    const updatedUserDismissed = current.dismissedModalBookingIds.filter(
      (id) => id !== targetBooking.bookingId,
    );

    set({
      pendingBooking: targetBooking,
      isModalVisible: true,
      dismissedModalBookingIds: updatedUserDismissed,
    });

    SecureStore.setItemAsync(
      USER_DISMISSED_MODAL_KEY,
      JSON.stringify(updatedUserDismissed),
    ).catch(() => {});
  },

  dismissModal: async () => {
    const current = get();
    const bookingId = current.pendingBooking?.bookingId;
    const updatedUserDismissed = bookingId
      ? Array.from(new Set([...current.dismissedModalBookingIds, bookingId]))
      : current.dismissedModalBookingIds;

    // Close modal, but KEEP pendingBooking so customer track screen can show persistent review banner
    // STRICT RULE: Happy Code is NEVER revealed on dismiss!
    set({
      isModalVisible: false,
      dismissedModalBookingIds: updatedUserDismissed,
    });

    try {
      await SecureStore.setItemAsync(
        USER_DISMISSED_MODAL_KEY,
        JSON.stringify(updatedUserDismissed),
      );
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to persist dismissed modal state', e);
    }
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
      dismissedBookingIds: updatedDismissed,
    });

    try {
      await SecureStore.deleteItemAsync(STORE_KEY);
      await SecureStore.setItemAsync(DISMISSED_KEY, JSON.stringify(updatedDismissed));
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to clear SecureStore', e);
    }
  },

  hydrateStore: async () => {
    try {
      const [storedDismissed, storedUserDismissed, stored] = await Promise.all([
        SecureStore.getItemAsync(DISMISSED_KEY),
        SecureStore.getItemAsync(USER_DISMISSED_MODAL_KEY),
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

      let userDismissed: string[] = [];
      if (storedUserDismissed) {
        try {
          userDismissed = JSON.parse(storedUserDismissed);
        } catch {
          userDismissed = [];
        }
      }

      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.booking?.bookingId) {
          const bId = parsed.booking.bookingId;
          if (!dismissed.includes(bId)) {
            const isDismissed = userDismissed.includes(bId);
            set({
              pendingBooking: parsed.booking,
              revealedHappyCode: parsed.revealedHappyCode || null,
              isModalVisible: !isDismissed,
              dismissedBookingIds: dismissed,
              dismissedModalBookingIds: userDismissed,
            });
            return;
          }
        }
      }

      set({
        dismissedBookingIds: dismissed,
        dismissedModalBookingIds: userDismissed,
      });
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to hydrate state', e);
    }
  },
}));
