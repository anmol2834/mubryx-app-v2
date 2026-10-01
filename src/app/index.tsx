import { useAuthStore } from '@/store/authStore';
import { useCategoriesQuery } from '@/hooks/queries/useCategoriesQuery';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useEffect, useState } from 'react';
import {
    BackHandler,
    Platform,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    View,
} from 'react-native';

import { useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import { HomeHeader } from '@/components/home/Header';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { QuickServices } from '@/components/home/QuickServices';
import { HomeBottomShowcase } from '@/components/home/HomeBottomShowcase';
import { useLocation } from '@/context/LocationContext';
import { BottomNavigation, TabName } from '@/components/navigation/BottomNavigation';
import { Brand } from '@/constants/brand';
import { NotificationsScreen } from '@/screens/Notifications';
import { ProfileScreen } from '@/screens/Profile';
import { ReviewsScreen } from '@/screens/Reviews';
import { BookingHistoryScreen } from '@/screens/BookingHistory';
import { TrackScreen } from '@/screens/Track';

const SectionDivider = memo(function SectionDivider() {
  return <View style={styles.divider} />;
});

const FooterPadding = memo(function FooterPadding() {
  return <View style={styles.footerPad} />;
});

export default function HomeScreen() {
  const user = useAuthStore(s => s.user);
  const tokens = useAuthStore(s => s.tokens);
  const isLoading = useAuthStore(s => s.isLoading);
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ tab?: TabName; bookingId?: string }>();
  const [activeTab, setActiveTab] = useState<TabName>(() => params.tab || 'home');
  const [notifVisible, setNotifVisible] = useState(false);
  const [targetTrackBookingId, setTargetTrackBookingId] = useState<string | null>(() => params.bookingId || null);
  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(() => new Set(['home', params.tab || 'home']));
  const [hasOpenedNotifs, setHasOpenedNotifs] = useState(false);

  // ── Ultra-Fast Background Prefetch for Bookings ─────────────────────────────
  // Deferred by 1500ms so Home page renders completely first with zero network competition
  useEffect(() => {
    if (user?.id && tokens?.accessToken) {
      const timer = setTimeout(() => {
        queryClient.prefetchQuery({
          queryKey: ['bookings', user.id, 'completed'],
          queryFn: async () => {
            const res = await bookingService.getBookings('completed');
            return res.data || [];
          },
          staleTime: 5 * 60 * 1000,
        });
        queryClient.prefetchQuery({
          queryKey: ['bookings', user.id, 'upcoming'],
          queryFn: async () => {
            const res = await bookingService.getBookings('upcoming');
            return res.data || [];
          },
          staleTime: 5 * 60 * 1000,
        });
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [user?.id, tokens?.accessToken, queryClient]);

  const markTabVisited = useCallback((tab: TabName) => {
    setVisitedTabs((prev) => {
      if (prev.has(tab)) return prev;
      const next = new Set(prev);
      next.add(tab);
      return next;
    });
  }, []);

  useEffect(() => {
    if (params.tab) {
      setActiveTab(params.tab);
      markTabVisited(params.tab);
      setNotifVisible(false);
    }
    if (params.bookingId) {
      setTargetTrackBookingId(params.bookingId);
    }
  }, [params.tab, params.bookingId, markTabVisited]);

  const { refetch: refetchCategories } = useCategoriesQuery();
  const { refetch: refetchCart } = useCartQuery();
  const { refreshLocation } = useLocation();
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  useEffect(() => {
    const onBackPress = () => {
      if (notifVisible) {
        setNotifVisible(false);
        return true;
      }
      if (activeTab !== 'home') {
        setActiveTab('home');
        setTargetTrackBookingId(null);
        return true;
      }
      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [activeTab, notifVisible]);

  const handleHomeRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    const start = Date.now();
    try {
      await Promise.allSettled([
        refetchCategories(),
        refetchCart(),
        refreshLocation(true),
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
  }, [refetchCategories, refetchCart, refreshLocation]);

  const handleTabChange = useCallback((tab: TabName) => {
    setActiveTab(tab);
    markTabVisited(tab);
    setNotifVisible(false);
  }, [markTabVisited]);

  const handleNavigateToTrack = useCallback((bookingId?: string) => {
    if (bookingId) {
      setTargetTrackBookingId(bookingId);
    }
    setActiveTab('track');
    markTabVisited('track');
    setNotifVisible(false);
  }, [markTabVisited]);

  const handleTrackBack = useCallback(() => {
    setTargetTrackBookingId(null);
    setActiveTab('home');
  }, []);

  const handleBookService = useCallback(() => {
    setActiveTab('home');
  }, []);

  const handleNotifOpen = useCallback(() => {
    setNotifVisible(true);
    setHasOpenedNotifs(true);
  }, []);

  const handleNotifBack = useCallback(() => {
    setNotifVisible(false);
  }, []);

  const handleNotifReview = useCallback(() => {
    setNotifVisible(false);
    setActiveTab('review');
    markTabVisited('review');
  }, [markTabVisited]);

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  const homeVisible = activeTab === 'home' && !notifVisible;
  const profileVisible = activeTab === 'profile' && !notifVisible;
  const trackVisible = activeTab === 'track' && !notifVisible;
  const reviewVisible = activeTab === 'review' && !notifVisible;

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Brand.white}
        translucent={false}
      />

      {/* Home tab — kept mounted, hidden when inactive */}
      <View style={[styles.tabScreen, !homeVisible && styles.hidden]}>
        <HomeHeader onNotifPress={handleNotifOpen} />
        <View style={styles.contentArea}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
            removeClippedSubviews={Platform.OS === 'android'}
            refreshControl={
              <RefreshControl
                refreshing={isPullRefreshing}
                onRefresh={handleHomeRefresh}
                colors={[Brand.primary]}
                tintColor={Brand.primary}
              />
            }>
          <HeroCarousel />
          <SectionDivider />
          <QuickServices />
          <SectionDivider />
          <HomeBottomShowcase />
          <FooterPadding />
        </ScrollView>
        </View>
      </View>

      {/* History tab — lazily mounted on first access */}
      {visitedTabs.has('history') && (
        <View style={[styles.tabScreen, activeTab !== 'history' && styles.hidden]}>
          <BookingHistoryScreen />
        </View>
      )}

      {/* Profile tab — lazily mounted on first access */}
      {visitedTabs.has('profile') && (
        <View style={[styles.tabScreen, !profileVisible && styles.hidden]}>
          <ProfileScreen onNavigateToTrack={handleNavigateToTrack} />
        </View>
      )}

      {/* Track tab — lazily mounted on first access */}
      {visitedTabs.has('track') && (
        <View style={[styles.tabScreen, !trackVisible && styles.hidden]}>
          <TrackScreen
            isActive={trackVisible}
            targetBookingId={targetTrackBookingId}
            onBack={handleTrackBack}
            onBookService={handleBookService}
          />
        </View>
      )}

      {/* Reviews tab — lazily mounted on first access */}
      {visitedTabs.has('review') && (
        <View style={[styles.tabScreen, !reviewVisible && styles.hidden]}>
          <ReviewsScreen isActive={reviewVisible} />
        </View>
      )}

      {/* Notifications overlay — mounts on first open, hidden when not active */}
      {hasOpenedNotifs && (
        <View style={[styles.tabScreen, styles.notifOverlay, !notifVisible && styles.hidden]}>
          <NotificationsScreen
            isActive={notifVisible}
            onBack={handleNotifBack}
            onNavigateToTrack={handleNavigateToTrack}
            onNavigateToReview={handleNotifReview}
          />
        </View>
      )}

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.white,
  },
  // Each tab screen fills the full root; only one is visible at a time
  tabScreen: {
    flex: 1,
    backgroundColor: Brand.white,
  },
  // Hides a screen without unmounting it — instant tab switching, no remount cost
  hidden: {
    display: 'none',
  },
  contentArea: {
    flex: 1,
    position: 'relative',
  },
  scroll: {
    flex: 1,
    backgroundColor: Brand.white,
  },
  scrollContent: {
    backgroundColor: Brand.white,
  },
  divider: {
    height: 8,
    backgroundColor: Brand.offWhite,
  },
  footerPad: {
    height: 120,
    backgroundColor: Brand.white,
  },
  notifOverlay: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    backgroundColor: Brand.white,
  },
});
