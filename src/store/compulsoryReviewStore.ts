import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const STORE_KEY = 'mubryx_pending_review_state';
const DISMISSED_KEY = 'mubryx_dismissed_reviews';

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
  setPendingReview: (booking: PendingReviewBooking) => Promise<void>;
  setHappyCodeRevealed: (happyCode: string) => Promise<void>;
  clearPendingReview: () => Promise<void>;
  hydrateStore: () => Promise<void>;
}

export const useCompulsoryReviewStore = create<CompulsoryReviewState>((set, get) => ({
  pendingBooking: null,
  isModalVisible: false,
  revealedHappyCode: null,
  dismissedBookingIds: [],

  setPendingReview: async (booking: PendingReviewBooking) => {
    const current = get();

    // If the user already completed and dismissed review for this booking, don't reopen
    if (current.dismissedBookingIds.includes(booking.bookingId)) {
      return;
    }

    // CRITICAL: If happy code is already revealed for this booking, do NOT overwrite it with null!
    if (current.pendingBooking?.bookingId === booking.bookingId && current.revealedHappyCode) {
      set({
        pendingBooking: { ...current.pendingBooking, ...booking },
        isModalVisible: true,
      });
      return;
    }

    set({
      pendingBooking: booking,
      isModalVisible: true,
      revealedHappyCode: null,
    });

    try {
      await SecureStore.setItemAsync(STORE_KEY, JSON.stringify({ booking, revealedHappyCode: null }));
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to save state to SecureStore', e);
    }
  },

  setHappyCodeRevealed: async (happyCode: string) => {
    set({
      revealedHappyCode: happyCode,
      isModalVisible: true,
    });
    const current = get().pendingBooking;
    try {
      await SecureStore.setItemAsync(STORE_KEY, JSON.stringify({ booking: current, revealedHappyCode: happyCode }));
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
      const storedDismissed = await SecureStore.getItemAsync(DISMISSED_KEY);
      let dismissed: string[] = [];
      if (storedDismissed) {
        try {
          dismissed = JSON.parse(storedDismissed);
        } catch {
          dismissed = [];
        }
      }

      const stored = await SecureStore.getItemAsync(STORE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.booking?.bookingId) {
          // If already dismissed, don't show
          if (!dismissed.includes(parsed.booking.bookingId)) {
            set({
              pendingBooking: parsed.booking,
              revealedHappyCode: parsed.revealedHappyCode || null,
              isModalVisible: true,
              dismissedBookingIds: dismissed,
            });
            return;
          }
        }
      }

      set({ dismissedBookingIds: dismissed });
    } catch (e) {
      console.warn('[CompulsoryReviewStore] Failed to hydrate state', e);
    }
  },
}));
