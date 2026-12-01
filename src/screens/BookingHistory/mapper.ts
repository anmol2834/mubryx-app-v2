import type { Booking, BookingStatus as ApiStatus } from '@/types/booking';
import type { CompletedBooking, UpcomingBooking, BookingStatus as UiStatus } from './mockData';
import { getCategoryAssetSource } from '@/utils/categoryImages';

const DEFAULT_SERVICE_IMAGE = require('@/assets/images/ac-service.webp');

function mapApiStatusToUiStatus(status: ApiStatus): UiStatus {
  switch (status) {
    case 'SERVICE_COMPLETED':
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELLED':
    case 'FAILED':
      return 'Cancelled';
    case 'SERVICE_STARTED':
    case 'TECHNICIAN_ON_THE_WAY':
    case 'TECHNICIAN_ARRIVED':
      return 'In Progress';
    case 'TECHNICIAN_ASSIGNED':
    case 'TECHNICIAN_ACCEPTED':
    case 'PARTIALLY_ASSIGNED':
      return 'Assigned';
    case 'PENDING_MATCHING':
    case 'TECHNICIAN_SEARCHING':
    default:
      return 'Pending';
  }
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

function formatTime(isoString: string | null | undefined): string {
  if (!isoString) return 'ASAP';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return 'ASAP';
  }
}

import { formatPrice } from '@/utils/number';

export function mapBookingToCompleted(b: Booking): CompletedBooking {
  if (!b) {
    return {
      id: '',
      serviceId: '',
      bookingId: '',
      service: 'Home Service',
      category: 'General Service',
      date: 'Recently',
      location: 'Service Address',
      technician: 'Assigned Engineer',
      amount: '₹0',
      amountRaw: 0,
      image: DEFAULT_SERVICE_IMAGE,
      timestamp: Math.floor(Date.now() / 1000),
      invoiceNumber: null,
      invoiceUrl: null,
      items: [],
    };
  }

  const items = Array.isArray(b.items) ? b.items : [];
  const primaryItem = items[0] || null;
  const serviceTitle =
    items.length > 1
      ? `${primaryItem?.title ?? 'Service'} +${items.length - 1} more`
      : (primaryItem?.title ?? (b as any).service ?? (b as any).serviceTitle ?? 'Home Service');

  const categoryName = primaryItem?.category ?? (b as any).category ?? 'General Service';
  const assetSource = getCategoryAssetSource(categoryName) ?? DEFAULT_SERVICE_IMAGE;

  const addressStr =
    b.serviceAddress?.completeAddress ||
    (b as any).address ||
    (b as any).location ||
    'Service Address';

  const rawAmount =
    b.pricing?.total ??
    (b as any).amountRaw ??
    (b as any).totalAmount ??
    (b as any).amount ??
    0;

  const safeCreatedAt = b.createdAt || (b as any).updatedAt || new Date().toISOString();
  const mappedStatus = mapApiStatusToUiStatus(b.status || 'COMPLETED');
  const techObj =
    (b as any).technician ||
    (b as any).assignedTechnician ||
    (b as any).engineer ||
    (primaryItem as any)?.technician;
  const resolvedTechName =
    techObj?.fullName ||
    techObj?.name ||
    techObj?.user?.name ||
    (typeof (b as any).technician === 'string' ? (b as any).technician : null);

  return {
    id: b.bookingId || (b as any).id || '',
    serviceId: primaryItem?.serviceId || primaryItem?.id || b.bookingId || (b as any).id || '',
    bookingId: b.bookingNumber || b.bookingId || (b as any).id || '',
    service: serviceTitle,
    category: categoryName,
    date: formatDate(safeCreatedAt),
    location: addressStr,
    technician: resolvedTechName || (mappedStatus === 'Cancelled' ? 'Not Assigned' : 'Assigned Engineer'),
    amount: `₹${formatPrice(rawAmount)}`,
    amountRaw: Math.round(Number(rawAmount) * 100) / 100,
    image: assetSource,
    timestamp: Math.floor(new Date(safeCreatedAt).getTime() / 1000),
    invoiceNumber: b.invoiceNumber ?? null,
    invoiceUrl: b.invoiceUrl ?? null,
    status: mappedStatus,
    statusRaw: b.status,
    isReviewed: Boolean((b as any).isReviewed || (b as any).review),
    rating: (b as any).review?.rating ?? null,
    items,
  };
}

export function mapBookingToUpcoming(b: Booking): UpcomingBooking {
  if (!b) {
    return {
      id: '',
      bookingId: '',
      service: 'Home Service',
      category: 'General Service',
      scheduledDate: 'Today',
      scheduledTime: 'As soon as possible',
      address: 'Service Address',
      technician: null,
      amount: '₹0',
      amountRaw: 0,
      status: 'Pending',
      image: DEFAULT_SERVICE_IMAGE,
      timestamp: Math.floor(Date.now() / 1000),
      invoiceNumber: null,
      invoiceUrl: null,
      items: [],
    };
  }

  const items = Array.isArray(b.items) ? b.items : [];
  const primaryItem = items[0] || null;
  const serviceTitle =
    items.length > 1
      ? `${primaryItem?.title ?? 'Service'} +${items.length - 1} more`
      : (primaryItem?.title ?? (b as any).service ?? (b as any).serviceTitle ?? 'Home Service');

  const categoryName = primaryItem?.category ?? (b as any).category ?? 'General Service';
  const assetSource = getCategoryAssetSource(categoryName) ?? DEFAULT_SERVICE_IMAGE;

  const safeCreatedAt = b.createdAt || (b as any).updatedAt || new Date().toISOString();

  const scheduledDateStr = b.scheduledAt
    ? formatDate(b.scheduledAt)
    : (b as any).scheduledDate || `Today, ${formatDate(safeCreatedAt)}`;

  const scheduledTimeStr = b.scheduledAt
    ? formatTime(b.scheduledAt)
    : (b as any).scheduledTime || 'As soon as possible';

  const hasTechnicianAssigned = Boolean(
    b.technicianId ||
    (b as any).technician ||
    (b as any).engineer ||
    (items.some((i: any) => i?.technicianId || i?.technician))
  );

  let mappedStatus = mapApiStatusToUiStatus(b.status || 'PENDING_MATCHING');
  if (hasTechnicianAssigned && mappedStatus === 'Pending') {
    mappedStatus = 'Assigned';
  }

  const addressStr =
    b.serviceAddress?.completeAddress ||
    (b as any).address ||
    (b as any).location ||
    'Service Address';

  const rawAmount =
    b.pricing?.total ??
    (b as any).amountRaw ??
    (b as any).totalAmount ??
    (b as any).amount ??
    0;

  const upcomingTechObj =
    (b as any).technician ||
    (b as any).assignedTechnician ||
    (b as any).engineer ||
    (primaryItem as any)?.technician;
  const upcomingTechName =
    upcomingTechObj?.fullName ||
    upcomingTechObj?.name ||
    upcomingTechObj?.user?.name ||
    (typeof (b as any).technician === 'string' ? (b as any).technician : null);

  return {
    id: b.bookingId || (b as any).id || '',
    bookingId: b.bookingNumber || b.bookingId || (b as any).id || '',
    service: serviceTitle,
    category: categoryName,
    scheduledDate: scheduledDateStr,
    scheduledTime: scheduledTimeStr,
    address: addressStr,
    technician: hasTechnicianAssigned ? (upcomingTechName || 'Assigned Engineer') : null,
    amount: `₹${formatPrice(rawAmount)}`,
    amountRaw: Math.round(Number(rawAmount) * 100) / 100,
    status: mappedStatus,
    image: assetSource,
    timestamp: Math.floor(new Date(safeCreatedAt).getTime() / 1000),
    invoiceNumber: b.invoiceNumber ?? null,
    invoiceUrl: b.invoiceUrl ?? null,
    items,
  };
}
