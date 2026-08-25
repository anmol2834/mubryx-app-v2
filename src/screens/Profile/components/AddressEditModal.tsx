import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SavedAddress } from '../constants';
import { useLocation } from '@/context/LocationContext';
import {
  searchPlacePredictions,
  fetchGooglePlaceDetails,
  generateSessionToken,
  type LocationPrediction,
  type Coordinates,
} from '@/services/locationService';

interface AddressEditModalProps {
  address: SavedAddress | null;
  onSave: (updatedAddress: SavedAddress) => void;
  onClose: () => void;
}

const TAGS = ['Home', 'Office', 'Other'] as const;
type Tag = (typeof TAGS)[number];

export const AddressEditModal = forwardRef<BottomSheetModal, AddressEditModalProps>(
  function AddressEditModal({ address, onSave, onClose }, ref) {
    const insets = useSafeAreaInsets();
    const location = useLocation();

    // Form State
    const [tag, setTag] = useState<Tag>('Home');
    const [fullAddress, setFullAddress] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [city, setCity] = useState<string | undefined>();
    const [state, setState] = useState<string | undefined>();
    const [isDefault, setIsDefault] = useState(false);

    // Coordinates State (Locked on location selection)
    const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
    const [isLocationSelected, setIsLocationSelected] = useState(false);

    // Search & Session Token State
    const [searchQuery, setSearchQuery] = useState('');
    const [predictions, setPredictions] = useState<LocationPrediction[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const sessionTokenRef = useRef<string>(generateSessionToken());
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Reset or Pre-fill form when `address` prop changes
    useEffect(() => {
      if (address && address.id !== 'new') {
        const existingTag = (address.label as Tag) || 'Home';
        setTag(existingTag);
        setFullAddress(address.completeAddress || (address as any).address || '');
        setPostalCode(address.postalCode || '');
        setCity(address.city || undefined);
        setState(address.state || undefined);
        setIsDefault(address.isDefault ?? false);

        if (address.latitude && address.longitude) {
          setSelectedCoords({ latitude: address.latitude, longitude: address.longitude });
          setIsLocationSelected(true);
        } else {
          setSelectedCoords(null);
          setIsLocationSelected(true);
        }
      } else {
        // Creating a new address
        setTag((address?.label as Tag) || 'Home');
        setFullAddress('');
        setPostalCode('');
        setCity(undefined);
        setState(undefined);
        setIsDefault(false);
        setSearchQuery('');
        setPredictions([]);
        setSelectedCoords(null);
        setIsLocationSelected(false);
        sessionTokenRef.current = generateSessionToken();
      }
    }, [address]);

    // Handle debounced search query change with location bias & 300ms debounce
    const handleSearchChange = useCallback(
      (text: string) => {
        setSearchQuery(text);
        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (text.trim().length < 1) {
          setPredictions([]);
          setIsSearching(false);
          return;
        }

        setIsSearching(true);
        debounceRef.current = setTimeout(async () => {
          const userCoords = location.coordinates;
          const userCity = location.address?.city;
          const results = await searchPlacePredictions(
            text,
            userCoords,
            userCity,
            sessionTokenRef.current
          );
          setPredictions(results);
          setIsSearching(false);
        }, 300);
      },
      [location.coordinates, location.address?.city]
    );

    // Handle selecting a prediction from the dropdown
    const handleSelectPrediction = useCallback(async (item: LocationPrediction) => {
      Keyboard.dismiss();
      setSearchQuery('');
      setPredictions([]);

      // If placeId exists, fetch full Place Details (coords, formatted_address, pincode)
      if (item.placeId) {
        setIsSearching(true);
        const details = await fetchGooglePlaceDetails(item.placeId, sessionTokenRef.current);
        setIsSearching(false);

        if (details) {
          setSelectedCoords(details.coords);
          setFullAddress(details.address.formatted || item.formattedAddress);
          if (details.address.city) setCity(details.address.city);
          if (details.address.state) setState(details.address.state);
          if (details.address.postalCode) setPostalCode(details.address.postalCode);
          setIsLocationSelected(true);
          sessionTokenRef.current = generateSessionToken();
          return;
        }
      }

      // Fallback if details API not used or missing
      if (item.latitude && item.longitude) {
        setSelectedCoords({ latitude: item.latitude, longitude: item.longitude });
      }
      setFullAddress(item.formattedAddress);
      if (item.city) setCity(item.city);
      if (item.state) setState(item.state);
      if (item.postalCode) setPostalCode(item.postalCode);

      setIsLocationSelected(true);
      sessionTokenRef.current = generateSessionToken();
    }, []);

    // Handle using current GPS location
    const handleUseCurrentLocation = useCallback(async () => {
      Keyboard.dismiss();
      if (location.coordinates && location.address) {
        setSelectedCoords(location.coordinates);
        setFullAddress(location.address.formatted);
        if (location.address.city) setCity(location.address.city);
        if (location.address.state) setState(location.address.state);
        if (location.address.postalCode) setPostalCode(location.address.postalCode);
        setIsLocationSelected(true);
      }
    }, [location]);

    const snapPoints = useMemo(() => ['92%'], []);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    const handleSave = () => {
      if (!fullAddress.trim()) return;

      Keyboard.dismiss();

      const finalLat = selectedCoords?.latitude ?? address?.latitude ?? location.coordinates?.latitude;
      const finalLng = selectedCoords?.longitude ?? address?.longitude ?? location.coordinates?.longitude;

      onSave({
        id: address?.id || 'new',
        label: tag,
        completeAddress: fullAddress.trim(),
        address: fullAddress.trim(),
        postalCode: postalCode.trim() || undefined,
        city: city || address?.city || location.address?.city || undefined,
        state: state || address?.state || location.address?.state || undefined,
        latitude: finalLat,
        longitude: finalLng,
        provider: 'OPENSTREETMAP',
        isDefault,
      } as any);
    };

    return (
      <BottomSheetModal
        ref={ref}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        onDismiss={onClose}
        handleIndicatorStyle={styles.indicator}
        backgroundStyle={styles.sheetBackground}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize">
        <BottomSheetScrollView
          contentContainerStyle={[
            styles.contentContainer,
            { paddingBottom: insets.bottom + Spacing.xl + 40 },
          ]}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {address && address.id !== 'new' ? 'Edit Address' : 'Add New Address'}
          </Text>
          <Text style={styles.subtitle}>
            {address && address.id !== 'new'
              ? 'Update the details for this saved location.'
              : 'Search your location to auto-fill address details.'}
          </Text>

          <View style={styles.form}>
            {/* 1. Address Search Bar */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Search Location</Text>
              <View style={styles.searchWrap}>
                <BottomSheetTextInput
                  style={styles.searchInput}
                  placeholder="Search city, area, building or landmark..."
                  placeholderTextColor={Brand.textMuted}
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                  autoCorrect={false}
                />
                {isSearching && (
                  <ActivityIndicator size="small" color={Brand.primary} style={styles.searchSpinner} />
                )}
              </View>

              {/* Autocomplete Predictions Dropdown */}
              {predictions.length > 0 && (
                <View style={styles.predictionsWrap}>
                  {predictions.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.predictionRow}
                      onPress={() => handleSelectPrediction(item)}>
                      <View style={styles.predictionContent}>
                        <View style={styles.predictionTitleRow}>
                          <Text style={styles.predictionMain} numberOfLines={1}>
                            📍 {item.mainText}
                          </Text>
                          {item.distanceLabel && (
                            <Text style={styles.distanceBadge}>{item.distanceLabel}</Text>
                          )}
                        </View>
                        <Text style={styles.predictionSub} numberOfLines={2}>
                          {item.secondaryText}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Use Current GPS Location Button */}
              {!isLocationSelected && location.coordinates && (
                <TouchableOpacity style={styles.currentLocBtn} onPress={handleUseCurrentLocation}>
                  <Text style={styles.currentLocText}>🎯 Use My Current Location</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* 2. Revealed Form Section — Only shown after location selected or when editing */}
            {isLocationSelected && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Save Address As</Text>
                  <View style={styles.tagRow}>
                    {TAGS.map((t) => {
                      const isActive = tag === t;
                      return (
                        <Pressable
                          key={t}
                          style={[styles.tagPill, isActive && styles.tagPillActive]}
                          onPress={() => setTag(t)}>
                          <Text style={[styles.tagText, isActive && styles.tagTextActive]}>
                            {t === 'Home' ? '🏠' : t === 'Office' ? '🏢' : '📍'} {t}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Complete Address (House / Flat / Floor / Building)</Text>
                  <View style={styles.inputWrap}>
                    <BottomSheetTextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="e.g. Flat 402, Sunshine Heights, Main Street"
                      placeholderTextColor={Brand.textMuted}
                      value={fullAddress}
                      onChangeText={setFullAddress}
                      multiline
                      textAlignVertical="top"
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Pincode / Postal Code</Text>
                  <View style={styles.inputWrap}>
                    <BottomSheetTextInput
                      style={styles.input}
                      placeholder="e.g. 380001"
                      placeholderTextColor={Brand.textMuted}
                      value={postalCode}
                      onChangeText={setPostalCode}
                      keyboardType="numeric"
                      maxLength={6}
                    />
                  </View>
                </View>

                <View style={styles.switchRow}>
                  <View style={styles.switchTexts}>
                    <Text style={styles.switchTitle}>Set as Default Address</Text>
                    <Text style={styles.switchDesc}>Make this your primary location for service bookings</Text>
                  </View>
                  <Switch
                    value={isDefault}
                    onValueChange={setIsDefault}
                    trackColor={{ false: Brand.borderLight, true: Brand.primary }}
                    thumbColor={Brand.white}
                  />
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.saveBtn,
                    pressed && { opacity: 0.8 },
                    !fullAddress.trim() && styles.saveBtnDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!fullAddress.trim()}>
                  <Text style={styles.saveBtnText}>Save Address</Text>
                </Pressable>
              </>
            )}
          </View>
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  }
);

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: Brand.white,
    borderRadius: 24,
  },
  indicator: {
    backgroundColor: Brand.borderLight,
    width: 48,
    height: 6,
    borderRadius: 3,
    marginTop: 10,
  },
  contentContainer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
  },
  title: {
    ...Typography.h3,
    color: Brand.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.body,
    color: Brand.textSecondary,
    marginBottom: Spacing.lg,
  },
  form: {
    gap: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
    fontWeight: '600',
  },
  inputWrap: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  input: {
    ...Typography.body,
    color: Brand.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchWrap: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Brand.textPrimary,
    paddingVertical: 14,
  },
  searchSpinner: {
    marginLeft: 8,
  },
  predictionsWrap: {
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    borderRadius: Radius.md,
    marginTop: 4,
    overflow: 'hidden',
  },
  predictionRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Brand.borderLight,
  },
  predictionContent: {
    gap: 3,
  },
  predictionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  predictionMain: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    fontWeight: '700',
  },
  distanceBadge: {
    ...Typography.caption,
    fontSize: 11,
    fontWeight: '700',
    color: Brand.primary,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  predictionSub: {
    ...Typography.caption,
    color: Brand.textMuted,
  },
  currentLocBtn: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  currentLocText: {
    ...Typography.bodyMedium,
    color: Brand.primary,
    fontWeight: '700',
  },
  textArea: {
    height: 90,
  },
  tagRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tagPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  tagPillActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  tagText: {
    ...Typography.bodyMedium,
    color: Brand.textSecondary,
    fontWeight: '600',
  },
  tagTextActive: {
    color: Brand.white,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  switchTexts: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  switchTitle: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  switchDesc: {
    ...Typography.caption,
    color: Brand.textSecondary,
  },
  saveBtn: {
    backgroundColor: Brand.primary,
    paddingVertical: 16,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  saveBtnDisabled: {
    backgroundColor: Brand.surface,
    borderColor: Brand.borderLight,
    borderWidth: 1,
  },
  saveBtnText: {
    ...Typography.h4,
    color: Brand.white,
    fontWeight: '700',
  },
});
