import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
  TouchableOpacity
} from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View, Switch, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SavedAddress } from '../constants';

import { useLocation } from '@/context/LocationContext';
import { fetchPredictions, fetchPlaceDetails, PlacePrediction, generateSessionToken } from '@/components/location/LocationSearchModal';
import { SEARCH_DEBOUNCE_MS } from '@/constants/locationConstants';
import { ActivityIndicator, FlatList, Image } from 'react-native';

interface AddressEditModalProps {
  address: SavedAddress | null;
  onSave: (updatedAddress: SavedAddress) => void;
  onClose: () => void;
}

const TAGS = ['Home', 'Office', 'Other'] as const;
type Tag = typeof TAGS[number];

export const AddressEditModal = forwardRef<BottomSheetModal, AddressEditModalProps>(
  function AddressEditModal({ address, onSave, onClose }, ref) {
    const insets = useSafeAreaInsets();
    const location = useLocation();
    
    // Form state
    const [tag, setTag] = useState<Tag>('Home');
    const [fullAddress, setFullAddress] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [isDefault, setIsDefault] = useState(false);
    
    // Address location data
    const [lat, setLat] = useState<number | undefined>();
    const [lng, setLng] = useState<number | undefined>();
    const [placeId, setPlaceId] = useState<string | undefined>();
    const [city, setCity] = useState<string | undefined>();
    const [state, setState] = useState<string | undefined>();
    
    // Search state
    const [searchQuery, setSearchQuery] = useState('');
    const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const sessionTokenRef = React.useRef<string | null>(null);
    const requestCounterRef = React.useRef<number>(0);

    // When the address prop changes, pre-fill the form
    useEffect(() => {
      if (address && address.id !== 'new') {
        setTag((address.label as Tag) || 'Home');
        setFullAddress(address.completeAddress || (address as any).address || '');
        setIsDefault(address.isDefault ?? false);
        setPostalCode(address.postalCode || location.address?.postalCode || '');
        setLat(address.latitude ?? undefined);
        setLng(address.longitude ?? undefined);
        setPlaceId(address.placeId ?? undefined);
        setCity(address.city ?? undefined);
        setState(address.state ?? undefined);
      } else {
        setTag((address?.label as Tag) || 'Home');
        setFullAddress('');
        setIsDefault(false);
        setPostalCode(location.address?.postalCode || '');
        setLat(undefined);
        setLng(undefined);
        setPlaceId(undefined);
        setCity(undefined);
        setState(undefined);
      }
    }, [address, location.address?.postalCode]);

    const cacheRef = React.useRef<Record<string, PlacePrediction[]>>({});

    const handleSearchChange = useCallback((text: string) => {
      setSearchQuery(text);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      
      // Only search if length >= 3 to save generic API calls
      if (text.trim().length < 3) {
        setPredictions([]);
        sessionTokenRef.current = null;
        setIsSearching(false);
        return;
      }
      
      debounceRef.current = setTimeout(async () => {
        const trimmedQuery = text.trim().toLowerCase();
        
        if (cacheRef.current[trimmedQuery]) {
          setPredictions(cacheRef.current[trimmedQuery]);
          setIsSearching(false);
          return;
        }
        
        setIsSearching(true);
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = generateSessionToken();
        }
        const reqId = ++requestCounterRef.current;
        const results = await fetchPredictions(text, sessionTokenRef.current, location.coordinates);
        if (reqId === requestCounterRef.current) {
          cacheRef.current[trimmedQuery] = results;
          setPredictions(results);
          setIsSearching(false);
        }
      }, SEARCH_DEBOUNCE_MS);
    }, []);

    const handleSelectPrediction = useCallback(async (item: PlacePrediction) => {
      Keyboard.dismiss();
      setSearchQuery('');
      setPredictions([]);
      
      const token = sessionTokenRef.current || undefined;
      const details = await fetchPlaceDetails(item.placePrediction.placeId, token);
      
      sessionTokenRef.current = null;
      requestCounterRef.current++;
      
      if (details) {
        if (details.address.formatted) {
          setFullAddress(details.address.formatted);
        } else if (details.address.street) {
          setFullAddress((prev) => prev ? `${prev}, ${details.address.street}` : details.address.street);
        }
        if (details.address.postalCode) setPostalCode(details.address.postalCode);
        setLat(details.coords.latitude);
        setLng(details.coords.longitude);
        setPlaceId(item.placePrediction.placeId);
        setCity(details.address.city);
        setState(details.address.state);
      }
    }, []);

    const snapPoints = useMemo(() => ['80%', '95%'], []);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.4}
        />
      ),
      []
    );

    const handleSave = () => {
      if (!fullAddress.trim()) return;
      
      Keyboard.dismiss();
      onSave({
        id: address?.id || 'new',
        label: tag,
        completeAddress: fullAddress.trim(),
        address: fullAddress.trim(),
        postalCode: postalCode.trim() || undefined,
        city: city || address?.city || location.address?.city || undefined,
        state: state || address?.state || location.address?.state || undefined,
        latitude: lat ?? address?.latitude ?? location.coordinates?.latitude ?? undefined,
        longitude: lng ?? address?.longitude ?? location.coordinates?.longitude ?? undefined,
        placeId: placeId ?? address?.placeId ?? undefined,
        provider: 'GOOGLE',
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
      >
        <BottomSheetScrollView
          contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + Spacing.xl }]}
          keyboardShouldPersistTaps="always"
        >
          <Text style={styles.title}>Edit Address</Text>
          <Text style={styles.subtitle}>Update the details for this saved location.</Text>

          {/* Form Fields */}
          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <View style={styles.searchWrap}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search to auto-fill address..."
                  placeholderTextColor={Brand.textMuted}
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                  autoCorrect={false}
                />
                {isSearching && <ActivityIndicator size="small" color={Brand.primary} style={styles.searchSpinner} />}
              </View>
              {predictions.length > 0 && (
                <View style={styles.predictionsWrap}>
                  {predictions.map(p => (
                    <TouchableOpacity key={p.placePrediction.placeId} style={styles.predictionRow} onPress={() => handleSelectPrediction(p)}>
                      <Text style={styles.predictionMain} numberOfLines={1}>{p.placePrediction.structuredFormat.mainText.text}</Text>
                      <Text style={styles.predictionSub} numberOfLines={1}>{p.placePrediction.structuredFormat.secondaryText?.text}</Text>
                    </TouchableOpacity>
                  ))}
                  <View style={styles.attributionWrap}>
                    <Image source={{ uri: 'https://developers.google.com/static/maps/documentation/images/powered_by_google_on_white.png' }} style={styles.googleAttribution} />
                  </View>
                </View>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Save as</Text>
              <View style={styles.tagRow}>
                {TAGS.map((t) => {
                  const isActive = tag === t;
                  return (
                    <Pressable
                      key={t}
                      style={[styles.tagPill, isActive && styles.tagPillActive]}
                      onPress={() => setTag(t)}
                    >
                      <Text style={[styles.tagText, isActive && styles.tagTextActive]}>
                        {t === 'Home' ? '🏠' : t === 'Office' ? '🏢' : '📍'} {t}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Complete Address</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Flat / House No / Floor / Building / Area"
                  placeholderTextColor={Brand.textMuted}
                  value={fullAddress}
                  onChangeText={setFullAddress}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Postal Code / Pincode</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 400001"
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
                <Text style={styles.switchTitle}>Set as Default</Text>
                <Text style={styles.switchDesc}>Make this your primary address for bookings</Text>
              </View>
              <Switch
                value={isDefault}
                onValueChange={setIsDefault}
                trackColor={{ false: Brand.borderLight, true: Brand.primary }}
                thumbColor={Brand.white}
              />
            </View>
          </View>

          {/* Save Button */}
          <Pressable
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.8 }, !fullAddress.trim() && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!fullAddress.trim()}
          >
            <Text style={styles.saveBtnText}>Save Address</Text>
          </Pressable>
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
    marginBottom: Spacing.xl,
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
  predictionMain: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
  },
  predictionSub: {
    ...Typography.caption,
    color: Brand.textMuted,
  },
  textArea: {
    height: 100,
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
    paddingVertical: Spacing.sm,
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
  attributionWrap: {
    padding: 12,
    alignItems: 'flex-end',
    justifyContent: 'center',
    backgroundColor: Brand.white,
  },
  googleAttribution: {
    width: 120,
    height: 18,
    resizeMode: 'contain',
  },
});
