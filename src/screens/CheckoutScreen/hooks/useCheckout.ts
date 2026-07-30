/**
 * useCheckout — all checkout state in one place.
 * Reads from CartContext + LocationContext.
 * Owns: scheduleMode, selectedDate, selectedTime, notes, noteChips,
 *       paymentMethod, couponCode, couponApplied, couponDiscount.
 */

import { useCart } from '@/context/CartContext';
import { useLocation } from '@/context/LocationContext';
import { useCallback, useMemo, useState } from 'react';

export type ScheduleMode = 'asap' | 'scheduled';
export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'credit_card'
  | 'debit_card'
  | 'net_banking'
  | 'wallet';

export const NOTE_CHIPS = [
  'Dog at home',
  'Call before arrival',
  'Use Side Gate',
  'Apartment Access',
  'Bring Ladder',
  'Ring Doorbell Twice',
] as const;

export type NoteChip = (typeof NOTE_CHIPS)[number];

const MAX_NOTE_CHARS = 200;

export function useCheckout() {
  const cart = useCart();
  const location = useLocation();

  // ── Schedule ──────────────────────────────────────────────────────────────
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>('asap');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // ── Notes ─────────────────────────────────────────────────────────────────
  const [noteText, setNoteText] = useState('');
  const [activeChips, setActiveChips] = useState<Set<NoteChip>>(new Set());

  const toggleChip = useCallback((chip: NoteChip) => {
    setActiveChips((prev) => {
      const next = new Set(prev);
      if (next.has(chip)) next.delete(chip);
      else next.add(chip);
      return next;
    });
  }, []);

  const handleNoteChange = useCallback((text: string) => {
    if (text.length <= MAX_NOTE_CHARS) setNoteText(text);
  }, []);

  // ── Payment ───────────────────────────────────────────────────────────────
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  // ── Coupon ────────────────────────────────────────────────────────────────
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const applyCoupon = useCallback(async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    // Future: replace with real API call
    await new Promise((r) => setTimeout(r, 800));
    const code = couponInput.trim().toUpperCase();
    if (code === 'MUBRYX10') {
      setCouponApplied(code);
      setCouponDiscount(Math.round(cart.subtotal * 0.1));
      setCouponError(null);
    } else {
      setCouponError('Invalid coupon code. Try MUBRYX10.');
      setCouponApplied(null);
      setCouponDiscount(0);
    }
    setCouponLoading(false);
  }, [couponInput, cart.subtotal]);

  const removeCoupon = useCallback(() => {
    setCouponApplied(null);
    setCouponDiscount(0);
    setCouponInput('');
    setCouponError(null);
  }, []);

  // ── Totals ────────────────────────────────────────────────────────────────
  const grandTotal = useMemo(
    () => Math.max(0, cart.total - couponDiscount),
    [cart.total, couponDiscount]
  );

  return {
    // Cart
    items: cart.items,
    itemCount: cart.itemCount,
    subtotal: cart.subtotal,
    visitFee: cart.visitFee,
    total: cart.total,
    grandTotal,
    removeItem: cart.removeItem,

    // Location
    address: location.address,
    openLocationSelector: location.openLocationSelector,

    // Schedule
    scheduleMode,
    setScheduleMode,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,

    // Notes
    noteText,
    handleNoteChange,
    activeChips,
    toggleChip,
    maxNoteChars: MAX_NOTE_CHARS,

    // Payment
    paymentMethod,
    setPaymentMethod,

    // Coupon
    couponInput,
    setCouponInput,
    couponApplied,
    couponDiscount,
    couponError,
    couponLoading,
    applyCoupon,
    removeCoupon,
  };
}
