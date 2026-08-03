import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'expo-router';
import { memo, useCallback, useState } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    View,
} from 'react-native';

import { BrowseAppliance } from '@/components/home/BrowseAppliance';
import { HomeHeader } from '@/components/home/Header';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { SpecialOffers } from '@/components/home/Offers';
import { PopularProblems } from '@/components/home/PopularProblems';
import { QuickServices } from '@/components/home/QuickServices';
import { CustomerReviews } from '@/components/home/Reviews';
import { SearchBar } from '@/components/home/SearchBar';
import { WhyMubryx } from '@/components/home/WhyMubryx';
import { BottomNavigation, TabName } from '@/components/navigation/BottomNavigation';
import { LocationMovedBanner } from '@/components/location/LocationMovedBanner';
import { Brand } from '@/constants/brand';
import { ProfileScreen } from '@/screens/Profile';
import { TrackServiceScreen } from '@/screens/TrackService';
import { BookingHistoryScreen } from '@/screens/BookingHistory';

const SectionDivider = memo(function SectionDivider() {
  return <View style={styles.divider} />;
});

const FooterPadding = memo(function FooterPadding() {
  return <View style={styles.footerPad} />;
});

export default function HomeScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabName>('home');

  const handleTabChange = useCallback((tab: TabName) => {
    setActiveTab(tab);
  }, []);

  const handleNavigateToTrack = useCallback(() => {
    setActiveTab('track');
  }, []);

  const handleTrackBack = useCallback(() => {
    setActiveTab('profile');
  }, []);

  if (!user) return <Redirect href="/login" />;

  const homeVisible = activeTab === 'home';
  const profileVisible = activeTab === 'profile';
  const trackVisible = activeTab === 'track';

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Brand.white}
        translucent={false}
      />

      {/* Home tab — kept mounted, hidden when inactive */}
      <View style={[styles.tabScreen, !homeVisible && styles.hidden]}>
        <HomeHeader />
        <View style={styles.contentArea}>
          <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}>
          <SearchBar />
          <HeroCarousel />
          <SectionDivider />
          <QuickServices />
          <SectionDivider />
          <BrowseAppliance />
          <SectionDivider />
          <PopularProblems />
          <SectionDivider />
          <SpecialOffers />
          <SectionDivider />
          <WhyMubryx />
          <SectionDivider />
          <CustomerReviews />
          <FooterPadding />
        </ScrollView>
        <LocationMovedBanner />
        </View>
      </View>

      {/* History tab */}
      <View style={[styles.tabScreen, activeTab !== 'history' && styles.hidden]}>
        <BookingHistoryScreen />
      </View>

      {/* Profile tab */}
      <View style={[styles.tabScreen, !profileVisible && styles.hidden]}>
        <ProfileScreen onNavigateToTrack={handleNavigateToTrack} />
      </View>

      {/* Track tab */}
      <View style={[styles.tabScreen, !trackVisible && styles.hidden]}>
        <TrackServiceScreen onBack={handleTrackBack} />
      </View>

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
    height: 56,
    backgroundColor: Brand.offWhite,
  },
});
