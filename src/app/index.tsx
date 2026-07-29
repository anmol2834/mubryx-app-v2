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
import { Brand } from '@/constants/brand';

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

      <HomeHeader />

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
