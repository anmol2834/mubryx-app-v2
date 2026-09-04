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
  getCurrentCoordinates,
  reverseGeocode,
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
    const [landmark, setLandmark] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [city, setCity] = useState<string | undefined>();
    const [state, setState] = useState<string | undefined>();
    const [isDefault, setIsDefault] = useState(false);
    const [isLocatingCurrent, setIsLocatingCurrent] = useState(false);

    // Coordinates State (Locked on location selection)
    const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
    const [isLocationSelected, setIsLocationSelected] = useState(false);

    // Search & Session Token State
    const [searchQuery, setSearchQuery] = useState('');
    const [predictions, setPredictions] = useState<LocationPrediction[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const sessionTokenRef = useRef<string>(generateSessionToken());
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const searchSeqRef = useRef<number>(0);

    useEffect(() => {
      return () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (abortControllerRef.current) abortControllerRef.current.abort();
      };
    }, []);

    // Reset or Pre-fill form when `address` prop changes
    useEffect(() => {
      if (address && address.id !== 'new') {
        const existingTag = (address.label as Tag) || 'Home';
        setTag(existingTag);
        setFullAddress(address.completeAddress || (address as any).address || '');
        setLandmark(address.landmark || '');
        setPostalCode(address.postalCode || '');
        setCity(address.city || undefined);
        setState(address.state || undefined);
        setIsDefault(address.isDefault ?? false);

        if (address.latitude && address.longitude) {
          setSelectedCoords({ latitude: address.latitude, longitude: address.longitude });
          setIsLocationSelected(true);
        } else {
          setSelectedCoords(null);
          setIsLocationSelected(Boolean(address.completeAddress || (address as any).address));
        }
      } else {
        // Creating a new address
        setTag((address?.label as Tag) || 'Home');
        setFullAddress('');
        setLandmark('');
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

    // Handle debounced search query change with location bias, 250ms debounce, and stale request cancellation
    const handleSearchChange = useCallback(
      (text: string) => {
        setSearchQuery(text);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
        }

        if (text.trim().length < 1) {
          setPredictions([]);
          setIsSearching(false);
          return;
        }

        setIsSearching(true);
        const currentSeq = ++searchSeqRef.current;

        debounceRef.current = setTimeout(async () => {
          const controller = new AbortController();
          abortControllerRef.current = controller;

          try {
            const userCoords = location.coordinates;
            const userCity = location.address?.city;
            const results = await searchPlacePredictions(
              text,
              userCoords,
              userCity,
              sessionTokenRef.current,
              controller.signal,
            );

            // Stale request guard: only apply if this request matches latest input sequence
            if (currentSeq === searchSeqRef.current) {
              setPredictions(results);
              setIsSearching(false);
            }
          } catch (err: any) {
            if (err?.name !== 'AbortError' && currentSeq === searchSeqRef.current) {
              setIsSearching(false);
            }
          }
        }, 250);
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

    // Handle using current GPS location (fetches live fix and reverse geocodes if needed)
    const handleUseCurrentLocation = useCallback(async () => {
      Keyboard.dismiss();
      setIsLocatingCurrent(true);
      try {
        if (location.coordinates && location.address) {
          setSelectedCoords(location.coordinates);
          setFullAddress(location.address.formatted);
          if (location.address.city) setCity(location.address.city);
          if (location.address.state) setState(location.address.state);
          if (location.address.postalCode) setPostalCode(location.address.postalCode);
          setIsLocationSelected(true);
        } else {
          const freshCoords = await getCurrentCoordinates();
          const freshAddress = await reverseGeocode(freshCoords);
          setSelectedCoords(freshCoords);
          setFullAddress(freshAddress.formatted);
          if (freshAddress.city) setCity(freshAddress.city);
          if (freshAddress.state) setState(freshAddress.state);
          if (freshAddress.postalCode) setPostalCode(freshAddress.postalCode);
          setIsLocationSelected(true);
        }
      } catch (err: any) {
        console.warn('[AddressEditModal] Failed to obtain current location:', err);
      } finally {
        setIsLocatingCurrent(false);
      }
    }, [location.coordinates, location.address]);

    const snapPoints = useMemo(() => ['100%'], []);
    const scrollViewRef = useRef<any>(null);

    // Auto-scroll the focused landmark field safely above the software keyboard
    const handleLandmarkFocus = useCallback(() => {
      // Smoothly scroll down so landmark and save button remain fully in view
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }, []);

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

    const [landmarkTouched, setLandmarkTouched] = useState(false);
    const isLandmarkValid = landmark.trim().length > 0;
    const canSave = fullAddress.trim().length > 0 && isLandmarkValid;

    const handleSave = () => {
      setLandmarkTouched(true);
      if (!canSave) return;

      Keyboard.dismiss();

      const finalLat = selectedCoords?.latitude ?? address?.latitude ?? location.coordinates?.latitude;
      const finalLng = selectedCoords?.longitude ?? address?.longitude ?? location.coordinates?.longitude;

      onSave({
        id: address?.id || 'new',
        label: tag,
        completeAddress: fullAddress.trim(),
        address: fullAddress.trim(),
        landmark: landmark.trim(),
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
        topInset={insets.top}
        backdropComponent={renderBackdrop}
        onDismiss={onClose}
        handleIndicatorStyle={styles.indicator}
        backgroundStyle={styles.sheetBackground}
        enablePanDownToClose
        keyboardBehavior="extend"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize">
        <BottomSheetScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingBottom: insets.bottom + Spacing.xxl + 180 },
          ]}
          keyboardShouldPersistTaps="handled">
          {/* Header with Title and Close Button */}
          <View style={styles.modalHeaderRow}>
            <View style={styles.modalHeaderTitleWrap}>
              <Text style={styles.title}>
                {address && address.id !== 'new' ? 'Edit Address' : 'Add New Address'}
              </Text>
              <Text style={styles.subtitle}>
                {address && address.id !== 'new'
                  ? 'Select or search a location, and customize your landmark.'
                  : 'Search your location or use GPS to auto-fill address details.'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => (ref as any)?.current?.dismiss()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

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
              <TouchableOpacity
                style={[styles.currentLocBtn, isLocatingCurrent && styles.currentLocBtnLoading]}
                onPress={handleUseCurrentLocation}
                disabled={isLocatingCurrent}>
                {isLocatingCurrent ? (
                  <View style={styles.locatingRow}>
                    <ActivityIndicator size="small" color={Brand.primary} />
                    <Text style={styles.currentLocText}>Fetching Current Location...</Text>
                  </View>
                ) : (
                  <Text style={styles.currentLocText}>🎯 Use My Current Location</Text>
                )}
              </TouchableOpacity>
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

                {/* Complete Address — View Only Card */}
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={styles.label}>Complete Address (View Only)</Text>
                    {postalCode ? (
                      <View style={styles.pincodeBadge}>
                        <Text style={styles.pincodeBadgeText}>PIN: {postalCode}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.readOnlyCard}>
                    <View style={styles.readOnlyIconWrap}>
                      <Text style={styles.readOnlyPinIcon}>📍</Text>
                    </View>
                    <View style={styles.readOnlyTextWrap}>
                      <Text style={styles.readOnlyAddressText}>
                        {fullAddress || 'No address details available. Please select a location.'}
                      </Text>
                      <Text style={styles.readOnlyHint}>
                        Auto-filled from selected location. To change address, search above or use current location.
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Landmark Input — Compulsory */}
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={styles.label}>
                      Landmark (House / Flat / Floor / Nearby point) <Text style={styles.requiredStar}>*</Text>
                    </Text>
                    <Text style={styles.requiredBadge}>Required</Text>
                  </View>
                  <View style={[styles.inputWrap, landmarkTouched && !isLandmarkValid && styles.inputWrapError]}>
                    <BottomSheetTextInput
                      style={styles.input}
                      placeholder="e.g. Near Sola Bridge, Flat 402, 4th Floor"
                      placeholderTextColor={Brand.textMuted}
                      value={landmark}
                      onChangeText={(val) => {
                        setLandmark(val);
                        if (!landmarkTouched) setLandmarkTouched(true);
                      }}
                      onBlur={() => setLandmarkTouched(true)}
                      onFocus={handleLandmarkFocus}
                    />
                  </View>
                  {landmarkTouched && !isLandmarkValid && (
                    <Text style={styles.errorText}>
                      ⚠️ Please enter a landmark, house/flat number or floor to help the technician reach you.
                    </Text>
                  )}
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
                    !canSave && styles.saveBtnDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!canSave}>
                  <Text style={[styles.saveBtnText, !canSave && styles.saveBtnTextDisabled]}>
                    {isLandmarkValid ? 'Save Address' : 'Enter Landmark to Save'}
                  </Text>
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
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: 12,
  },
  modalHeaderTitleWrap: {
    flex: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.textSecondary,
    lineHeight: 18,
  },
  title: {
    ...Typography.h3,
    color: Brand.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.body,
    color: Brand.textSecondary,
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
    marginTop: 6,
  },
  currentLocBtnLoading: {
    opacity: 0.85,
  },
  locatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentLocText: {
    ...Typography.bodyMedium,
    color: Brand.primary,
    fontWeight: '700',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pincodeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  pincodeBadgeText: {
    ...Typography.caption,
    fontSize: 11,
    fontWeight: '700',
    color: Brand.textSecondary,
  },
  readOnlyCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Brand.borderLight,
    borderRadius: Radius.md,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  readOnlyIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  readOnlyPinIcon: {
    fontSize: 16,
  },
  readOnlyTextWrap: {
    flex: 1,
    gap: 4,
  },
  readOnlyAddressText: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    lineHeight: 22,
    fontWeight: '500',
  },
  readOnlyHint: {
    ...Typography.caption,
    fontSize: 11,
    color: Brand.textMuted,
    lineHeight: 16,
    marginTop: 2,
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
  requiredStar: {
    color: '#EF4444',
    fontWeight: '700',
  },
  requiredBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.xs,
    overflow: 'hidden',
  },
  inputWrapError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  errorText: {
    ...Typography.caption,
    color: '#EF4444',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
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
    backgroundColor: '#F1F5F9',
    borderColor: Brand.borderLight,
    borderWidth: 1,
  },
  saveBtnText: {
    ...Typography.h4,
    color: Brand.white,
    fontWeight: '700',
  },
  saveBtnTextDisabled: {
    color: Brand.textMuted,
  },
});
