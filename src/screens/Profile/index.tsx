import { Brand } from '@/constants/brand';
import { memo } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QUICK_ACTIONS, SETTINGS_SECTIONS, STAT_CARDS } from './constants';
import { AddressesSection } from './components/AddressesSection';
//import { BookingsSection } from './components/BookingsSection';
import { LogoutSection } from './components/LogoutSection';
import { ProfileHero } from './components/ProfileHero';
//import { QuickActions } from './components/QuickActions';
import { SettingsList } from './components/SettingsList';
import { StatsGrid } from './components/StatsGrid';
import { UpcomingBookingCard } from './components/UpcomingBookingCard';
import { WalletRewardsSection } from './components/WalletRewardsSection';
import { useProfile } from './hooks/useProfile';

const Divider = memo(function Divider() {
  return <View style={s.divider} />;
});

interface Props {
  onNavigateToTrack?: () => void;
}

export const ProfileScreen = memo(function ProfileScreen({ onNavigateToTrack }: Props) {
  const insets = useSafeAreaInsets();
  const profile = useProfile(onNavigateToTrack);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={[s.content, { paddingBottom: 100 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}>

        <ProfileHero
          user={profile.user}
          onEditProfile={profile.onEditProfile}
          onNotifications={profile.onNotifications}
          onSettings={profile.onSettings}
        />

        <Divider />

        <StatsGrid stats={STAT_CARDS} />

        <Divider />

        {/* <QuickActions actions={QUICK_ACTIONS} onPress={profile.onQuickAction} /> */}

        <Divider />

        <UpcomingBookingCard
          booking={profile.activeBooking}
          onTrack={profile.onTrackService}
        />

        <Divider />

        {/* <BookingsSection
          bookings={profile.bookings}
          onBookingPress={profile.onBookingPress}
        /> */}

        <Divider />

        <AddressesSection
          addresses={profile.addresses}
          onAdd={profile.onAddAddress}
          onEdit={profile.onEditAddress}
        />

        <Divider />

        <WalletRewardsSection
          walletBalance={profile.walletBalance}
          rewardPoints={profile.rewardPoints}
        />

        <Divider />

        <SettingsList
          sections={SETTINGS_SECTIONS}
          onRowPress={profile.onSettingsRowPress}
          biometricEnabled={profile.biometricEnabled}
          onToggleBiometric={profile.onToggleBiometric}
        />

        <LogoutSection
          visible={profile.logoutSheetVisible}
          onLogoutPress={profile.onLogoutPress}
          onConfirm={profile.onLogoutConfirm}
          onCancel={profile.onLogoutCancel}
        />

      </ScrollView>
    </View>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.offWhite,
  },
  scroll: { flex: 1 },
  content: { backgroundColor: Brand.offWhite },
  divider: {
    height: 8,
    backgroundColor: Brand.offWhite,
  },
});
