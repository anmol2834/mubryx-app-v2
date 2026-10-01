import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { socketManager } from '@/lib/socket';
import { useBookingsQuery } from '@/hooks/queries/useBookingsQuery';
import { applyBookingRealtimeUpdate } from '@/services/booking/bookingCacheReconciler';

import { $variables, styles } from './bookingHistory.styles';
import { BookingHeader } from './components/BookingHeader';
import { BookingSearchBar } from './components/BookingSearchBar';
import { BookingTabs, type TabKey } from './components/BookingTabs';
import { BookingFilterBar } from './components/BookingFilterBar';
import { CompletedCard } from './components/CompletedCard';
import { UpcomingCard } from './components/UpcomingCard';
import { BookingDetailModal, type BookingData } from './components/BookingDetailModal';
import { SkeletonList } from './components/SkeletonList';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import {
  type CompletedBooking,
  type FilterOption,
  type SortOption,
  type UpcomingBooking,
} from './mockData';
import { mapBookingToCompleted, mapBookingToUpcoming } from './mapper';

// ─── Filter & Sorting Helpers ───────────────────────────────────────────────

function applySort<T extends { timestamp: number; amountRaw: number }>(
  items: T[],
  sort: SortOption
): T[] {
  const arr = [...items];
  switch (sort) {
    case 'latest':     return arr.sort((a, b) => b.timestamp - a.timestamp);
    case 'oldest':     return arr.sort((a, b) => a.timestamp - b.timestamp);
    case 'price_high': return arr.sort((a, b) => b.amountRaw - a.amountRaw);
    case 'price_low':  return arr.sort((a, b) => a.amountRaw - b.amountRaw);
    default:           return arr;
  }
}

function applyFilter<T extends { timestamp: number }>(items: T[], filter: FilterOption): T[] {
  if (filter === 'all') return items;
  const now = Math.floor(Date.now() / 1000);
  if (filter === 'recent')     return items.filter(i => now - i.timestamp < 30 * 86400);
  if (filter === 'this_month') return items.filter(i => {
    const d = new Date(i.timestamp * 1000);
    const nowD = new Date();
    return d.getMonth() === nowD.getMonth() && d.getFullYear() === nowD.getFullYear();
  });
  if (filter === 'last_month') return items.filter(i => {
    const d = new Date(i.timestamp * 1000);
    const lastM = new Date();
    lastM.setMonth(lastM.getMonth() - 1);
    return d.getMonth() === lastM.getMonth() && d.getFullYear() === lastM.getFullYear();
  });
  return items;
}

function searchCompleted(items: CompletedBooking[], q: string): CompletedBooking[] {
  if (!q.trim()) return items;
  const lower = q.toLowerCase();
  return items.filter(
    i =>
      i.service.toLowerCase().includes(lower) ||
      i.bookingId.toLowerCase().includes(lower) ||
      i.technician.toLowerCase().includes(lower) ||
      i.category.toLowerCase().includes(lower)
  );
}

function searchUpcoming(items: UpcomingBooking[], q: string): UpcomingBooking[] {
  if (!q.trim()) return items;
  const lower = q.toLowerCase();
  return items.filter(
    i =>
      i.service.toLowerCase().includes(lower) ||
      i.bookingId.toLowerCase().includes(lower) ||
      (i.technician && i.technician.toLowerCase().includes(lower)) ||
      i.category.toLowerCase().includes(lower)
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export const BookingHistoryScreen = memo(function BookingHistoryScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sort, setSort] = useState<SortOption>('latest');
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(null);

  const scrollRef = useRef<ScrollView>(null);

  // Real backend queries for upcoming and completed bookings
  const upcomingQuery = useBookingsQuery('upcoming');
  const completedQuery = useBookingsQuery('completed');

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    const start = Date.now();
    try {
      await Promise.allSettled([
        upcomingQuery.refetch(),
        completedQuery.refetch(),
      ]);
    } finally {
      const elapsed = Date.now() - start;
      const minDelay = Math.max(0, 400 - elapsed);
      if (minDelay > 0) {
        setTimeout(() => setIsPullRefreshing(false), minDelay);
      } else {
        setIsPullRefreshing(false);
      }
    }
  }, [upcomingQuery, completedQuery]);

  // Real-time socket sync for instant status changes & completed tab movement
  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    const onStatusUpdate = (envelope: any) => {
      const payload = envelope?.data || envelope;
      applyBookingRealtimeUpdate(queryClient, payload, 'BookingHistory');
    };

    socket.on('booking:assigned', onStatusUpdate);
    socket.on('booking:status_changed', onStatusUpdate);
    socket.on('booking:review_submitted', onStatusUpdate);
    socket.on('booking:completed', onStatusUpdate);

    return () => {
      socket.off('booking:assigned', onStatusUpdate);
      socket.off('booking:status_changed', onStatusUpdate);
      socket.off('booking:review_submitted', onStatusUpdate);
      socket.off('booking:completed', onStatusUpdate);
    };
  }, [queryClient]);

  const isCurrentTabLoading =
    activeTab === 'completed'
      ? completedQuery.isLoading && !completedQuery.data
      : upcomingQuery.isLoading && !upcomingQuery.data;

  const isCurrentTabError =
    activeTab === 'completed'
      ? completedQuery.isError && !completedQuery.data
      : upcomingQuery.isError && !upcomingQuery.data;

  const isRefreshing = isPullRefreshing;

  const handleTabChange = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    setSearch('');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const handleRetry = useCallback(() => {
    handleRefresh();
  }, [handleRefresh]);

  const completedList = useMemo<CompletedBooking[]>(() => {
    const raw = completedQuery.data || [];
    return raw.map(mapBookingToCompleted);
  }, [completedQuery.data]);

  const upcomingList = useMemo<UpcomingBooking[]>(() => {
    const raw = upcomingQuery.data || [];
    return raw.map(mapBookingToUpcoming);
  }, [upcomingQuery.data]);

  const filteredCompleted = useMemo(() => {
    const searched = searchCompleted(completedList, search);
    const filtered = applyFilter(searched, filter);
    return applySort(filtered, sort);
  }, [completedList, search, filter, sort]);

  const filteredUpcoming = useMemo(() => {
    const searched = searchUpcoming(upcomingList, search);
    const filtered = applyFilter(searched, filter);
    return applySort(filtered, sort);
  }, [upcomingList, search, filter, sort]);

  const isSearchEmpty =
    activeTab === 'completed'
      ? filteredCompleted.length === 0
      : filteredUpcoming.length === 0;

  const emptyType = search.trim() ? 'search' : activeTab;

  // Open modal handlers
  const handleOpenCompletedDetails = useCallback((item: CompletedBooking) => {
    setSelectedBooking({
      id: item.id,
      bookingId: item.bookingId,
      service: item.service,
      category: item.category,
      date: item.date,
      time: 'Completed',
      status: 'Completed',
      amount: item.amount,
      amountRaw: item.amountRaw,
      technician: item.technician,
      rating: 4.8,
      location: item.location,
      image: item.image,
      invoiceUrl: item.invoiceUrl,
      invoiceNumber: item.invoiceNumber,
      items: item.items,
    });
  }, []);

  const handleOpenUpcomingDetails = useCallback((item: UpcomingBooking) => {
    setSelectedBooking({
      id: item.id,
      bookingId: item.bookingId,
      service: item.service,
      category: item.category,
      date: item.scheduledDate,
      time: item.scheduledTime,
      status: item.status,
      amount: item.amount,
      amountRaw: item.amountRaw,
      technician: item.technician || 'Certified Mubryx Pro',
      rating: 4.9,
      address: item.address,
      image: item.image,
      invoiceUrl: item.invoiceUrl,
      invoiceNumber: item.invoiceNumber,
      items: item.items,
    });
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedBooking(null);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />

      {/* Header */}
      <BookingHeader />

      {/* Flipkart style Search Bar */}
      <BookingSearchBar
        value={search}
        onChangeText={setSearch}
        placeholder={
          activeTab === 'completed'
            ? 'Search in completed orders…'
            : 'Search in upcoming bookings…'
        }
      />

      {/* Modern Segmented Tabs */}
      <BookingTabs
        active={activeTab}
        completedCount={completedList.length}
        upcomingCount={upcomingList.length}
        onChange={handleTabChange}
      />

      {/* Filter and Sort Chips */}
      <BookingFilterBar
        filter={filter}
        sort={sort}
        onFilterChange={setFilter}
        onSortChange={setSort}
      />

      {/* List Content */}
      {isCurrentTabLoading ? (
        <SkeletonList />
      ) : isCurrentTabError ? (
        <ErrorState onRetry={handleRetry} />
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[styles.listContent, { paddingBottom: 110 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={$variables.primaryDark}
              colors={[$variables.primaryDark]}
            />
          }>
          {isSearchEmpty ? (
            <EmptyState
              type={emptyType}
              onRetry={search.trim() ? () => setSearch('') : undefined}
            />
          ) : activeTab === 'completed' ? (
            filteredCompleted.map(item => (
              <CompletedCard
                key={item.id}
                item={item}
                onViewDetails={handleOpenCompletedDetails}
              />
            ))
          ) : (
            filteredUpcoming.map(item => (
              <UpcomingCard
                key={item.id}
                item={item}
                onViewDetails={handleOpenUpcomingDetails}
              />
            ))
          )}
        </ScrollView>
      )}

      {/* Pure React Native Order Details Modal */}
      <BookingDetailModal
        booking={selectedBooking}
        visible={Boolean(selectedBooking)}
        onClose={handleCloseDetails}
      />
    </View>
  );
});
