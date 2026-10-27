/**
 * bookingService — data layer for the Booking Flow module.
 *
 * This layer calls the REAL backend API.
 * The UI hooks (useBookingFlow) and animation components are unchanged.
 * Only this service changes between mock and real implementation.
 */

import type { BookingResult, CreateBookingPayload } from '../types';
import { MOCK_ENGINEERS, buildInitialStages } from '../mock/engineers';
import { bookingService as apiBookingService } from '@/services/bookingService';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}



// ─── Create Booking ───────────────────────────────────────────────────────────

export async function createBooking(
  payload: CreateBookingPayload,
): Promise<BookingResult> {
  // Call the real backend API
  const res = await apiBookingService.createBooking({
    addressId: payload.addressId,
    bookingType: payload.bookingType,
    scheduledAt: payload.scheduledAt ?? null,
    paymentMethod: payload.paymentMethod,
    notes: payload.notes,
    couponCode: payload.couponCode,
    idempotencyKey: payload.idempotencyKey,
    customerCurrentLocation: payload.customerCurrentLocation,
  });

  if (!res.ok || !res.data) {
    // Extract the error code for structured error handling
    const errorCode = (res.apiError as any)?.code || 'BOOKING_CREATION_FAILED';
    const error = new Error(res.error || 'Booking failed. Please try again.');
    (error as any).errorCode = errorCode;
    (error as any).statusCode = res.statusCode;
    throw error;
  }

  const booking = (res.data || {}) as any;

  // Safe items extraction
  const items = Array.isArray(booking.items) ? booking.items : [];
  const primaryItem = items[0] || {};
  const serviceName =
    items.length > 1
      ? `${primaryItem.title || 'Service'} +${items.length - 1} more`
      : primaryItem.title || 'Home Service';

  // Format display schedule
  const now = new Date();
  const scheduledDate =
    payload.displayScheduledDate ||
    `Today, ${now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
  const scheduledTime = payload.displayScheduledTime || 'ASAP';

  const rawPrice =
    booking.pricing?.total ??
    booking.totalAmount ??
    booking.pricing?.subtotal ??
    0;

  const rawAddress =
    booking.serviceAddress?.completeAddress ||
    booking.serviceAddress?.address ||
    booking.serviceAddress?.label ||
    payload.displayAddress ||
    'Service Address';

  return {
    bookingId: String(booking.id || booking.bookingId || `MBX-${Date.now()}`),
    bookingNumber: String(booking.bookingNumber || booking.id || `MBX-${Date.now()}`),
    otp: String(booking.otp ?? '3295'),
    status: 'assigned',
    engineer: null,
    estimatedArrival: '~15 min',
    stages: [],

    serviceName,
    serviceIcon: '🔧',
    scheduledDate,
    scheduledTime,
    price: Math.round(Number(rawPrice || 0) * 100) / 100,
    paymentMethod: String(booking.paymentMethod || 'CASH_ON_SERVICE'),
    address: String(rawAddress),
  };
}

// ─── Cancel Booking ───────────────────────────────────────────────────────────

export async function cancelBooking(bookingId: string): Promise<void> {
  await apiBookingService.cancelBooking(bookingId, {
    reason: 'Cancelled by customer from app',
  });
}
