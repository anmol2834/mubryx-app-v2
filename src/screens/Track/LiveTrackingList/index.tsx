import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import { memo, useCallback } from 'react';
import { FlatList, Platform, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ActiveBooking } from '../types';
import { LiveBookingCard } from './components/LiveBookingCard';
import { TrackEmptyState } from './components/TrackEmptyState';
import { TrackListSkeleton } from './components/TrackListSkeleton';

import { HeaderIllustration } from './components/HeaderIllustration';

// ─── Header ───────────────────────────────────────────────────────────────────

const ListHeader = memo(function ListHeader() {
  return (
    <View style={s.listHeader}>
      <View style={s.listHeaderText}>
        <Text style={s.listTitle}>Track Your Services</Text>
        <Text style={s.listSubtitle}>
          Live updates and real-time tracking{'\n'}of your booked services.
        </Text>
      </View>
      <HeaderIllustration />
    </View>
  );
});

const ListFooter = memo(function ListFooter() {
  return <View style={{ height: Spacing.xxl }} />;
});

interface Props {
  bookings: ActiveBooking[];
  isLoading: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onSelect: (bookingId: string) => void;
  onBookService: () => void;
}

export const LiveTrackingList = memo(function LiveTrackingList({
  bookings,
  isLoading,
  isRefreshing = false,
  onRefresh,
  onSelect,
  onBookService,
}: Props) {
  const insets = useSafeAreaInsets();

  const renderItem = useCallback(
    ({ item, index }: { item: ActiveBooking; index: number }) => (
      <LiveBookingCard booking={item} rank={index + 1} onPress={onSelect} />
    ),
    [onSelect],
  );

  const keyExtractor = useCallback((item: ActiveBooking) => item.bookingId, []);

  if (isLoading) {
    return (
      <View style={[s.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
        <TrackListSkeleton />
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={[s.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                colors={[Brand.primary]}
                tintColor={Brand.primary}
              />
            ) : undefined
          }>
          <TrackEmptyState onBookService={onBookService} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
      <FlatList
        data={bookings}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={<ListHeader />}
        ListFooterComponent={<ListFooter />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={false}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={7}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[Brand.primary]}
              tintColor={Brand.primary}
            />
          ) : undefined
        }
      />
    </View>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    ...Platform.select({
      android: { paddingTop: 0 },
    }),
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.base,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: Spacing.base,
  },
  listHeaderText: {
    flex: 1,
    paddingRight: 8,
    gap: 4,
  },
  listTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  listSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    fontWeight: '400' as const,
  },
});
