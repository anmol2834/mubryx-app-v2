import { Brand, Spacing } from '@/constants/brand';
import { memo, useCallback, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookingHeader } from './components/BookingHeader';
import { BookingTabs, type TabKey } from './components/BookingTabs';
import { CompletedCard } from './components/CompletedCard';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { SkeletonList } from './components/SkeletonList';
import { UpcomingCard } from './components/UpcomingCard';
import { COMPLETED_BOOKINGS, UPCOMING_BOOKINGS } from './mockData';

export const BookingHistoryScreen = memo(function BookingHistoryScreen() {
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab]   = useState<TabKey>('completed');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const scrollRef = useRef<ScrollView>(null);

  const handleTabChange = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const handleRetry = useCallback(() => {
    setError(false);
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  }, []);

  const isEmpty =
    activeTab === 'completed'
      ? COMPLETED_BOOKINGS.length === 0
      : UPCOMING_BOOKINGS.length === 0;

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />

      <BookingHeader />

      <BookingTabs
        active={activeTab}
        completedCount={COMPLETED_BOOKINGS.length}
        upcomingCount={UPCOMING_BOOKINGS.length}
        onChange={handleTabChange}
      />

      {loading ? (
        <SkeletonList />
      ) : error ? (
        <ErrorState onRetry={handleRetry} />
      ) : (
        <ScrollView
          ref={scrollRef}
          style={s.scroll}
          contentContainerStyle={[s.list, { paddingBottom: 100 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Brand.primary}
              colors={[Brand.primary]}
            />
          }>

          {isEmpty ? (
            <EmptyState type={activeTab} />
          ) : activeTab === 'completed' ? (
            COMPLETED_BOOKINGS.map(item => (
              <CompletedCard key={item.id} item={item} />
            ))
          ) : (
            UPCOMING_BOOKINGS.map(item => (
              <UpcomingCard key={item.id} item={item} />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
});

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.offWhite },
  scroll: { flex: 1 },
  list: {
    padding: Spacing.screen,
    gap: Spacing.md,
  },
});
