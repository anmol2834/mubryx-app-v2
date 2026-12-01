import { bookingService } from '@/services/bookingService';
import type { ActiveBooking, TrackStageId } from '../types';
import { isLiveBooking, sortBookingsByProgress } from '../utils';

import { STAGE_PRIORITY, type LiveStageId } from '../types';

export function mapApiBookingToActiveBooking(b: any): ActiveBooking {
  const firstItem = b.items?.[0] || b.service || {};
  const serviceTitle =
    firstItem.title ||
    firstItem.serviceTitle ||
    firstItem.serviceTitleSnapshot ||
    b.serviceName ||
    'Service';

  let currentStage: TrackStageId = 'confirmed';
  if (b.status === 'COMPLETED' || b.status === 'SERVICE_COMPLETED' || b.status === 'PAYMENT_PENDING') {
    currentStage = 'completed';
  } else if (b.status === 'SERVICE_STARTED' || b.status === 'IN_PROGRESS') {
    currentStage = 'started';
  } else if (b.status === 'TECHNICIAN_ARRIVED' || b.status === 'ARRIVED') {
    currentStage = 'arrived';
  } else if (b.status === 'NEARBY') {
    currentStage = 'nearby';
  } else if (b.status === 'TECHNICIAN_ON_THE_WAY' || b.status === 'EN_ROUTE') {
    currentStage = 'journey';
  } else if (b.status === 'TECHNICIAN_ASSIGNED' || b.status === 'TECHNICIAN_ACCEPTED' || b.technician) {
    currentStage = 'assigned';
  }

  const extractedPrice =
    b.pricing?.total ??
    b.totalAmount ??
    b.amount ??
    (Array.isArray(b.items) && b.items.length > 0
      ? b.items.reduce(
          (sum: number, item: any) =>
            sum + (item.lineTotal ?? (item.unitPrice ? item.unitPrice * (item.quantity || 1) : 0)),
          0,
        )
      : firstItem.lineTotal ?? firstItem.unitPrice ?? 0);

  const techObj = b.technician || b.assignedTechnician || b.engineer || b.items?.[0]?.technician;
  const techName = techObj?.fullName || techObj?.name || (techObj?.user ? techObj.user.name : null) || b.engineer?.name;
  const techPhone = techObj?.phone || (techObj?.user ? techObj.user.phone : null) || b.engineer?.phone || b.technician?.phone || '';

  const isAssigned = ['assigned', 'journey', 'nearby', 'arrived', 'started', 'completed'].includes(currentStage);
  const isJourney = ['journey', 'nearby', 'arrived', 'started', 'completed'].includes(currentStage);
  const isArrived = ['arrived', 'started', 'completed'].includes(currentStage);
  const isStarted = ['started', 'completed'].includes(currentStage);
  const isCompleted = currentStage === 'completed';

  // Format scheduled date nicely matching "Today, 26 Jul 2026" or "Tomorrow, 27 Jul 2026" or "22 Jul 2026"
  let formattedDate = b.scheduledDate || 'Today';
  if (b.scheduledAt) {
    try {
      const d = new Date(b.scheduledAt);
      const now = new Date();
      const isToday =
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear();

      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const isTomorrow =
        d.getDate() === tomorrow.getDate() &&
        d.getMonth() === tomorrow.getMonth() &&
        d.getFullYear() === tomorrow.getFullYear();

      const dayMonthYear = d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      if (isToday) {
        formattedDate = `Today, ${dayMonthYear}`;
      } else if (isTomorrow) {
        formattedDate = `Tomorrow, ${dayMonthYear}`;
      } else {
        formattedDate = dayMonthYear;
      }
    } catch {
      formattedDate = b.scheduledDate || 'Today';
    }
  }

  // Format scheduled time slot
  let formattedTime = b.scheduledSlot || b.slot || '';
  if (!formattedTime && b.scheduledAt) {
    try {
      const start = new Date(b.scheduledAt);
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2 hr window
      const formatT = (date: Date) =>
        date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      formattedTime = `${formatT(start)} - ${formatT(end)}`;
    } catch {
      formattedTime = '11:00 AM - 1:00 PM';
    }
  }
  if (!formattedTime) {
    formattedTime = '11:00 AM - 1:00 PM';
  }

  const rawBookingId = b.bookingId || b.id || b._id;
  const bookingNumber =
    b.bookingNumber ||
    (rawBookingId
      ? rawBookingId.startsWith('MBX')
        ? rawBookingId
        : `MBX-${String(rawBookingId).slice(-6).toUpperCase()}`
      : 'MBX-784512');

  const serviceImage = firstItem.serviceImage || b.serviceImage || firstItem.service?.image || null;
  const categoryImage = firstItem.categoryImage || b.categoryImage || firstItem.service?.Category?.image || null;
  const categorySlug = firstItem.categorySlug || b.categorySlug || firstItem.service?.Category?.slug || null;
  const categoryName = firstItem.categoryName || b.categoryName || firstItem.service?.Category?.name || firstItem.category || b.category || null;

  return {
    id: rawBookingId,
    bookingId: rawBookingId,
    bookingNumber,
    serviceName: serviceTitle,
    serviceIcon: '🔧',
    applianceName: categoryName || firstItem.category || b.category || serviceTitle,
    serviceImage,
    categoryImage,
    categorySlug,
    categoryName,
    statusRaw: b.status,
    currentStage,
    eta: b.eta || (currentStage === 'journey' ? '15 mins' : currentStage === 'arrived' ? 'Arrived' : '30 mins'),
    scheduledDate: formattedDate,
    scheduledTime: formattedTime,
    price: extractedPrice,
    paymentMethod: b.paymentMethod || 'Online',
    warranty: b.warranty || '30 Days Warranty',
    estimatedDuration: firstItem.duration || b.estimatedDuration || '45 mins',
    engineer: techName ? {
      id: techObj?.id || techObj?._id || 'tech1',
      name: techName,
      avatarInitials: techName.slice(0, 2).toUpperCase(),
      avatarColor: '#1565C0',
      rating: techObj?.rating ? Number(techObj.rating).toFixed(1) : '4.8',
      experience: techObj?.experience || '5+ Yrs',
      isVerified: true,
      phone: techPhone,
      photo: techObj?.photo || techObj?.profilePhoto || null,
      profilePhoto: techObj?.profilePhoto || techObj?.photo || null,
      completedJobs: techObj?.completedJobs ?? techObj?.completedBookingsCount ?? techObj?.jobsCount ?? techObj?.totalRatings ?? undefined,
    } : null,
    address: b.serviceAddress?.completeAddress || b.address?.completeAddress || b.address?.address || 'Service Location',
    landmark: b.serviceAddress?.landmark || b.address?.landmark || '',
    contactPerson: b.address?.contactPerson || 'Customer',
    contactPhone: b.address?.contactPhone || '',
    otp: b.otp || b.serviceStartOtp || b.startOtp || null,
    happyCode: b.happyCode || b.review?.happyCode || null,
    invoiceNumber: b.invoiceNumber || null,
    invoiceUrl: b.invoiceUrl || null,
    paymentStatus: b.paymentStatus || null,
    reviewRequested: Boolean(b.reviewRequested),
    isReviewed: Boolean(b.isReviewed || b.review),
    review: b.review || null,
    stages: [
      { id: 'confirmed', title: 'Booking Confirmed', description: 'Service confirmed', timestamp: b.createdAt || '', status: 'done' },
      { id: 'assigned', title: 'Technician Assigned', description: techName ? `${techName} assigned` : 'Assigning technician', timestamp: null, status: isAssigned ? 'done' : 'pending' },
      { id: 'journey', title: 'On the Way', description: 'Technician heading to location', timestamp: null, status: isJourney ? (currentStage === 'journey' ? 'active' : 'done') : 'pending' },
      { id: 'nearby', title: 'Nearby', description: 'Technician near location', timestamp: null, status: isArrived ? 'done' : currentStage === 'nearby' ? 'active' : 'pending' },
      { id: 'arrived', title: 'Arrived', description: 'Technician at location', timestamp: null, status: isArrived ? (currentStage === 'arrived' ? 'active' : 'done') : 'pending' },
      { id: 'started', title: 'Service Started', description: 'Work in progress', timestamp: null, status: isStarted ? (currentStage === 'started' ? 'active' : 'done') : 'pending' },
      { id: 'completed', title: 'Service Completed', description: 'Service done', timestamp: null, status: isCompleted ? 'done' : 'pending' },
    ],
  };
}

// ─── Fetch all live bookings for a user ───────────────────────────────────────

export async function getActiveBookings(_userId: string): Promise<ActiveBooking[]> {
  try {
    const res = await bookingService.getBookings('upcoming');
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      const active = res.data.map(mapApiBookingToActiveBooking).filter(isLiveBooking);
      return sortBookingsByProgress(active);
    }
  } catch {
    // Return empty array on error so UI displays professional empty state
  }
  return [];
}

// ─── Fetch a single booking by ID ────────────────────────────────────────────

export async function getTrackingByBookingId(bookingId: string): Promise<ActiveBooking | null> {
  try {
    const res = await bookingService.getBookingById(bookingId);
    if (res.ok && res.data) {
      return mapApiBookingToActiveBooking(res.data);
    }
  } catch {
    // Return null on error
  }
  return null;
}
