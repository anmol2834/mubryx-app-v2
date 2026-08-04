import { useAuth } from '@/context/AuthContext';
import { useCallback, useMemo, useState } from 'react';
import {
    MOCK_ACTIVE_BOOKING,
    MOCK_ADDRESSES,
    MOCK_BOOKINGS,
    MOCK_USER,
    type ActiveBooking,
    type BookingRecord,
    type SavedAddress,
    type UserProfile,
} from '../constants';

export interface ProfileState {
  user: UserProfile;
  bookings: BookingRecord[];
  addresses: SavedAddress[];
  activeBooking: ActiveBooking | null;
  walletBalance: number;
  rewardPoints: number;
  isLoading: boolean;
  logoutSheetVisible: boolean;
  biometricEnabled: boolean;
}

export interface ProfileActions {
  onEditProfile: () => void;
  onNotifications: () => void;
  onSettings: () => void;
  onSettingsRowPress: (id: string) => void;
  onAddAddress: () => void;
  onEditAddress: (id: string) => void;
  onBookingPress: (b: BookingRecord) => void;
  onTrackService: () => void;
  onQuickAction: (id: string) => void;
  onLogoutPress: () => void;
  onLogoutConfirm: () => void;
  onLogoutCancel: () => void;
  onToggleBiometric: () => void;
}

export function useProfile(onNavigateToTrack?: () => void): ProfileState & ProfileActions {
  const [logoutSheetVisible, setLogoutSheetVisible] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  const onEditProfile = useCallback(() => {}, []);
  const onNotifications = useCallback(() => {}, []);
  const onSettings = useCallback(() => {}, []);
  const onSettingsRowPress = useCallback((_id: string) => {}, []);
  const onAddAddress = useCallback(() => {}, []);
  const onEditAddress = useCallback((_id: string) => {}, []);
  const onBookingPress = useCallback((_b: BookingRecord) => {}, []);

  const onTrackService = useCallback(() => {
    onNavigateToTrack?.();
  }, [onNavigateToTrack]);

  const onQuickAction = useCallback((id: string) => {
    if (id === 'qa2') onNavigateToTrack?.();
  }, [onNavigateToTrack]);

  const { user: authUser, logout } = useAuth();

  const onLogoutPress = useCallback(() => setLogoutSheetVisible(true), []);
  const onLogoutConfirm = useCallback(async () => {
    setLogoutSheetVisible(false);
    await logout();
  }, [logout]);
  const onLogoutCancel = useCallback(() => setLogoutSheetVisible(false), []);
  const onToggleBiometric = useCallback(() => setBiometricEnabled((v) => !v), []);

  const resolvedUser: UserProfile = useMemo(() => ({
    ...MOCK_USER,
    name: authUser?.name ?? MOCK_USER.name,
    phone: authUser?.phone ?? MOCK_USER.phone,
    avatarInitials: authUser?.name
      ? authUser.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
      : MOCK_USER.avatarInitials,
  }), [authUser]);

  return useMemo(() => ({
    user: resolvedUser,
    bookings: MOCK_BOOKINGS,
    addresses: MOCK_ADDRESSES,
    activeBooking: MOCK_ACTIVE_BOOKING,
    walletBalance: 350,
    rewardPoints: 1240,
    isLoading: false,
    logoutSheetVisible,
    biometricEnabled,
    onEditProfile,
    onNotifications,
    onSettings,
    onSettingsRowPress,
    onAddAddress,
    onEditAddress,
    onBookingPress,
    onTrackService,
    onQuickAction,
    onLogoutPress,
    onLogoutConfirm,
    onLogoutCancel,
    onToggleBiometric,
  }), [
    resolvedUser,
    logoutSheetVisible,
    biometricEnabled,
    onEditProfile,
    onNotifications,
    onSettings,
    onSettingsRowPress,
    onAddAddress,
    onEditAddress,
    onBookingPress,
    onTrackService,
    onQuickAction,
    onLogoutPress,
    onLogoutConfirm,
    onLogoutCancel,
    onToggleBiometric,
  ]);
}
