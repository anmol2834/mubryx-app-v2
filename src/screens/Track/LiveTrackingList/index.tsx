import { memo, useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { $variables, styles } from '../track.styles';
import type { ActiveBooking } from '../types';
import { LiveBookingCard } from './components/LiveBookingCard';
import { TrackEmptyState } from './components/TrackEmptyState';
import { TrackListSkeleton } from './components/TrackListSkeleton';

function SearchIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="11" cy="11" r="8" />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Svg>
  );
}

function NavigationPinIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <Circle cx="12" cy="9" r="2.5" />
    </Svg>
  );
}

const ListHeader = memo(function ListHeader({
  searchQuery,
  onSearchChange,
  showSearch,
}: {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  showSearch: boolean;
}) {
  return (
    <View>
      <View style={styles.listHeader}>
        <View style={styles.listHeaderTopRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.listTitle}>Live Service Tracking</Text>
            <Text style={styles.listSubtitle}>
              Real-time updates, technician arrival status, and active job tracking.
            </Text>
          </View>
          <View style={styles.listIconBadge}>
            <NavigationPinIcon />
          </View>
        </View>
      </View>

      {showSearch && (
        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <SearchIcon />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by appliance, service, booking ID..."
              placeholderTextColor={$variables.textMuted}
              value={searchQuery}
              onChangeText={onSearchChange}
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>
        </View>
      )}
    </View>
  );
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
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = useMemo(() => {
    if (!searchQuery.trim()) return bookings;
    const lower = searchQuery.toLowerCase();
    return bookings.filter(
      b =>
        b.serviceName?.toLowerCase().includes(lower) ||
        b.bookingNumber?.toLowerCase().includes(lower) ||
        b.id?.toLowerCase().includes(lower) ||
        b.engineer?.name?.toLowerCase().includes(lower) ||
        b.categoryName?.toLowerCase().includes(lower)
    );
  }, [bookings, searchQuery]);

  const renderItem = useCallback(
    ({ item, index }: { item: ActiveBooking; index: number }) => (
      <LiveBookingCard booking={item} rank={index + 1} onPress={onSelect} />
    ),
    [onSelect]
  );

  const keyExtractor = useCallback((item: ActiveBooking) => item.bookingId || item.id, []);

  if (isLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />
        <ListHeader searchQuery="" onSearchChange={() => {}} showSearch={false} />
        <TrackListSkeleton />
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />
        <ListHeader searchQuery="" onSearchChange={() => {}} showSearch={false} />
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                colors={[$variables.primaryDark]}
                tintColor={$variables.primaryDark}
              />
            ) : undefined
          }>
          <TrackEmptyState onBookService={onBookService} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />
      <FlatList
        data={filteredBookings}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={
          <ListHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            showSearch={bookings.length > 2}
          />
        }
        contentContainerStyle={[styles.listContent, { paddingBottom: 110 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[$variables.primaryDark]}
              tintColor={$variables.primaryDark}
            />
          ) : undefined
        }
      />
    </View>
  );
});
