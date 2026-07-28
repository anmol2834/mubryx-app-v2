import React, { memo, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
} from 'react-native';
import Animated, {
  FadeInUp,
} from 'react-native-reanimated';

import { HomeHeader } from '@/components/home/Header';
import { SearchBar } from '@/components/home/SearchBar';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { QuickServices } from '@/components/home/QuickServices';
import { BrowseAppliance } from '@/components/home/BrowseAppliance';
import { PopularProblems } from '@/components/home/PopularProblems';
import { SpecialOffers } from '@/components/home/Offers';
import { WhyMubryx } from '@/components/home/WhyMubryx';
import { CustomerReviews } from '@/components/home/Reviews';
import { BottomNavigation, TabName } from '@/components/navigation/BottomNavigation';
import { Brand, Spacing } from '@/constants/brand';

const SectionDivider = memo(function SectionDivider() {
  return <View style={styles.divider} />;
});

const FooterPadding = memo(function FooterPadding() {
  return <View style={styles.footerPad} />;
});

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<TabName>('home');

  const handleTabChange = useCallback((tab: TabName) => {
    setActiveTab(tab);
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Brand.white}
        translucent={false}
      />

      {/* Header sits outside scroll — sticky */}
      <HomeHeader />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}>

        {/* Search */}
        <Animated.View entering={FadeInUp.delay(50).duration(400)}>
          <SearchBar />
        </Animated.View>

{/* Hero Carousel */}
        <Animated.View entering={FadeInUp.delay(100).duration(500)}>
          <HeroCarousel />
        </Animated.View>

        <SectionDivider />

        {/* Quick Services */}
        <Animated.View entering={FadeInUp.delay(150).duration(500)}>
          <QuickServices />
        </Animated.View>

        <SectionDivider />

        {/* Browse by Appliance */}
        <Animated.View entering={FadeInUp.delay(200).duration(500)}>
          <BrowseAppliance />
        </Animated.View>

        <SectionDivider />

        {/* Popular Problems */}
        <Animated.View entering={FadeInUp.delay(250).duration(500)}>
          <PopularProblems />
        </Animated.View>

        <SectionDivider />

        {/* Special Offers */}
        <Animated.View entering={FadeInUp.delay(300).duration(500)}>
          <SpecialOffers />
        </Animated.View>

        <SectionDivider />

        {/* Why Mubryx */}
        <Animated.View entering={FadeInUp.delay(350).duration(500)}>
          <WhyMubryx />
        </Animated.View>

        <SectionDivider />

        {/* Customer Reviews */}
        <Animated.View entering={FadeInUp.delay(400).duration(500)}>
          <CustomerReviews />
        </Animated.View>

        {/* Footer space for bottom nav */}
        <FooterPadding />
      </ScrollView>

      {/* Floating Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.white,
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
