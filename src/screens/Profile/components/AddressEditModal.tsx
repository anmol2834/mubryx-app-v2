import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SavedAddress } from '../constants';
import { useLocation } from '@/context/LocationContext';
import { addressService } from '@/services/addressService';
import {
  searchPlacePredictions,
  fetchGooglePlaceDetails,
  generateSessionToken,
  getCurrentCoordinates,
  reverseGeocode,
  type LocationPrediction,
  type Coordinates,
} from '@/services/locationService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface AddressEditModalHandle {
  present: () => void;
  dismiss: () => void;
}

interface AddressEditModalProps {
  address: SavedAddress | null;
  onSave: (updatedAddress: SavedAddress) => void;
  onClose: () => void;
}

const TAGS = ['Home', 'Office', 'Other'] as const;
type Tag = (typeof TAGS)[number];

export const AddressEditModal = forwardRef<AddressEditModalHandle, AddressEditModalProps>(
  function AddressEditModal({ address, onSave, onClose }, ref) {
    const insets = useSafeAreaInsets();
    const location = useLocation();

    const [visible, setVisible] = useState(false);
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    // Form State
    const [tag, setTag] = useState<Tag>('Home');
    const [fullAddress, setFullAddress] = useState('');
    const [landmark, setLandmark] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [city, setCity] = useState<string | undefined>();
    const [state, setState] = useState<string | undefined>();
    const [isDefault, setIsDefault] = useState(false);
    const [isLocatingCurrent, setIsLocatingCurrent] = useState(false);

    // Coordinates State
    const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
    const [isLocationSelected, setIsLocationSelected] = useState(false);

    // Coverage & Serviceability State
    const [coverageCheck, setCoverageCheck] = useState<{
      checking: boolean;
      checked: boolean;
      isServiceable: boolean;
      userMessage: string;
      pin: string;
    }>({
      checking: false,
      checked: false,
      isServiceable: true,
      userMessage: '',
      pin: '',
    });

    // Search & Predictions
    const [searchQuery, setSearchQuery] = useState('');
    const [predictions, setPredictions] = useState<LocationPrediction[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const sessionTokenRef = useRef<string>(generateSessionToken());
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const searchSeqRef = useRef<number>(0);
    const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    // Live coverage check whenever postalCode or fullAddress changes
    useEffect(() => {
      const rawPin =
        (postalCode ? postalCode.toString().replace(/\D/g, '').trim() : '') ||
        fullAddress?.match(/\b([1-9][0-9]{5})\b/)?.[1] ||
        '';

      if (!rawPin || rawPin.length !== 6) {
        if (selectedCoords?.latitude && selectedCoords?.longitude) {
          let isMounted = true;
          setCoverageCheck((prev) => ({ ...prev, checking: true }));
          addressService
            .checkServiceability({
              type: 'POINT',
              latitude: selectedCoords.latitude,
              longitude: selectedCoords.longitude,
            })
            .then((res) => {
              if (!isMounted) return;
              if (res.ok && res.data) {
                if (res.data.postalCode) {
                  setPostalCode(res.data.postalCode);
                }
                const isAvail = res.data.status === 'AVAILABLE';
                setCoverageCheck({
                  checking: false,
                  checked: true,
                  isServiceable: isAvail,
                  userMessage:
                    res.data.userMessage ||
                    (isAvail
                      ? 'Service is available in your area.'
                      : `Mubryx is currently not available in this area.`),
                  pin: res.data.postalCode || '',
                });
              } else {
                setCoverageCheck({
                  checking: false,
                  checked: false,
                  isServiceable: true,
                  userMessage: '',
                  pin: '',
                });
              }
            })
            .catch(() => {
              if (isMounted) setCoverageCheck((prev) => ({ ...prev, checking: false }));
            });
          return () => {
            isMounted = false;
          };
        }

        setCoverageCheck({
          checking: false,
          checked: false,
          isServiceable: true,
          userMessage: '',
          pin: rawPin,
        });
        return;
      }

      let isMounted = true;
      setCoverageCheck((prev) => ({ ...prev, checking: true, pin: rawPin }));

      const timer = setTimeout(() => {
        addressService
          .checkServiceability({
            type: 'PIN_PREVIEW',
            postalCode: rawPin,
          })
          .then((res) => {
            if (!isMounted) return;
            if (res.ok && res.data) {
              const isAvail = res.data.status === 'AVAILABLE';
              setCoverageCheck({
                checking: false,
                checked: true,
                isServiceable: isAvail,
                userMessage:
                  res.data.userMessage ||
                  (isAvail
                    ? 'Service is available in your area.'
                    : `Mubryx is currently not available at PIN ${rawPin}.`),
                pin: rawPin,
              });
            } else {
              setCoverageCheck({
                checking: false,
                checked: true,
                isServiceable: false,
                userMessage: `Mubryx is currently not available at PIN ${rawPin}.`,
                pin: rawPin,
              });
            }
          })
          .catch(() => {
            if (isMounted) {
              setCoverageCheck((prev) => ({ ...prev, checking: false }));
            }
          });
      }, 250);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }, [postalCode, fullAddress]);

    useEffect(() => {
      const showSub = Keyboard.addListener(
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
        (e) => {
          setKeyboardHeight(e.endCoordinates.height);
        }
      );
      const hideSub = Keyboard.addListener(
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
        () => {
          setKeyboardHeight(0);
        }
      );
      return () => {
        showSub.remove();
        hideSub.remove();
      };
    }, []);

    const animateIn = useCallback(() => {
      setVisible(true);
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          damping: 24,
          stiffness: 260,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }, [slideAnim, backdropAnim]);

    const animateOut = useCallback(
      (callback?: () => void) => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: SCREEN_HEIGHT,
            duration: 220,
            useNativeDriver: true,
          }),
          Animated.timing(backdropAnim, {
            toValue: 0,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setVisible(false);
          callback?.();
          onClose?.();
        });
      },
      [slideAnim, backdropAnim, onClose]
    );

    useImperativeHandle(
      ref,
      () => ({
        present: () => animateIn(),
        dismiss: () => animateOut(),
      }),
      [animateIn, animateOut]
    );

    useEffect(() => {
      return () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (abortControllerRef.current) abortControllerRef.current.abort();
      };
    }, []);

    // Sync address prop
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
              controller.signal
            );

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

    const handleSelectPrediction = useCallback(async (item: LocationPrediction) => {
      Keyboard.dismiss();
      setSearchQuery('');
      setPredictions([]);

      if (item.placeId) {
        setIsSearching(true);
        const details = await fetchGooglePlaceDetails(item.placeId, sessionTokenRef.current);
        setIsSearching(false);

        if (details) {
          setSelectedCoords(details.coords);
          setFullAddress(details.address.formatted || item.formattedAddress);
          if (details.address.city) setCity(details.address.city);
          if (details.address.state) setState(details.address.state);
          if (details.address.postalCode) {
            setPostalCode(details.address.postalCode);
          } else if (details.coords) {
            reverseGeocode(details.coords)
              .then((rev) => {
                if (rev.postalCode) setPostalCode(rev.postalCode);
              })
              .catch(() => {});
          }
          setIsLocationSelected(true);
          sessionTokenRef.current = generateSessionToken();
          return;
        }
      }

      if (item.latitude && item.longitude) {
        setSelectedCoords({ latitude: item.latitude, longitude: item.longitude });
      }
      setFullAddress(item.formattedAddress);
      if (item.city) setCity(item.city);
      if (item.state) setState(item.state);
      if (item.postalCode) {
        setPostalCode(item.postalCode);
      } else if (item.latitude && item.longitude) {
        reverseGeocode({ latitude: item.latitude, longitude: item.longitude })
          .then((rev) => {
            if (rev.postalCode) setPostalCode(rev.postalCode);
          })
          .catch(() => {});
      }

      setIsLocationSelected(true);
      sessionTokenRef.current = generateSessionToken();
    }, []);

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

      animateOut();
    };

    if (!visible) return null;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => animateOut()}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => animateOut()}>
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.sheetContainer,
              {
                paddingBottom: keyboardHeight > 0 ? (Platform.OS === 'android' ? keyboardHeight : 16) : insets.bottom + 16,
                maxHeight: keyboardHeight > 0 ? SCREEN_HEIGHT - insets.top - 20 : SCREEN_HEIGHT * 0.9,
              },
              { transform: [{ translateY: slideAnim }] },
            ]}>
            {/* Top Handle */}
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleWrap}>
                <Text style={styles.title}>
                  {address && address.id !== 'new' ? 'Edit Service Address' : 'Add Service Address'}
                </Text>
                <Text style={styles.subtitle}>
                  {address && address.id !== 'new'
                    ? 'Update your delivery details and nearby landmark'
                    : 'Search address or use current GPS location'}
                </Text>
              </View>
              <Pressable style={styles.closeBtn} onPress={() => animateOut()} hitSlop={8}>
                <Text style={styles.closeBtnText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              ref={scrollViewRef}
              style={styles.scrollArea}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              {/* Search Location Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Search Location</Text>
                <View style={styles.searchBox}>
                  <Text style={styles.searchIcon}>🔍</Text>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search city, area, society or landmark..."
                    placeholderTextColor="#94A3B8"
                    value={searchQuery}
                    onChangeText={handleSearchChange}
                    onFocus={() => {
                      setTimeout(() => {
                        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
                      }, 120);
                    }}
                    autoCorrect={false}
                  />
                  {isSearching && <ActivityIndicator size="small" color="#2874F0" />}
                </View>

                {/* Autocomplete Predictions */}
                {predictions.length > 0 && (
                  <View style={styles.predictionsBox}>
                    {predictions.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.predictionRow}
                        onPress={() => handleSelectPrediction(item)}>
                        <View style={styles.predictionTextCol}>
                          <Text style={styles.predictionMain} numberOfLines={1}>
                            📍 {item.mainText}
                          </Text>
                          <Text style={styles.predictionSub} numberOfLines={2}>
                            {item.secondaryText}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* GPS Button */}
                <TouchableOpacity
                  style={[styles.gpsBtn, isLocatingCurrent && styles.gpsBtnLoading]}
                  onPress={handleUseCurrentLocation}
                  disabled={isLocatingCurrent}>
                  {isLocatingCurrent ? (
                    <View style={styles.gpsRow}>
                      <ActivityIndicator size="small" color="#2874F0" />
                      <Text style={styles.gpsText}>Detecting current location...</Text>
                    </View>
                  ) : (
                    <Text style={styles.gpsText}>🎯 Use Current GPS Location</Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Revealed form details */}
              {isLocationSelected && (
                <>
                  {/* Address Type Tag */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Save Address As</Text>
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

                  {/* Complete Address Card */}
                  <View style={styles.fieldGroup}>
                    <View style={styles.labelWithBadge}>
                      <Text style={styles.fieldLabel}>Selected Address (Auto-filled)</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {postalCode ? (
                          <View style={styles.pinBadge}>
                            <Text style={styles.pinBadgeText}>PIN: {postalCode}</Text>
                          </View>
                        ) : null}
                        {coverageCheck.checking ? (
                          <View style={[styles.pinBadge, { backgroundColor: '#F1F5F9' }]}>
                            <Text style={[styles.pinBadgeText, { color: '#64748B' }]}>Checking...</Text>
                          </View>
                        ) : coverageCheck.checked ? (
                          coverageCheck.isServiceable ? (
                            <View style={[styles.pinBadge, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1 }]}>
                              <Text style={[styles.pinBadgeText, { color: '#059669', fontWeight: '700' }]}>✓ Serviceable</Text>
                            </View>
                          ) : (
                            <View style={[styles.pinBadge, { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1 }]}>
                              <Text style={[styles.pinBadgeText, { color: '#DC2626', fontWeight: '700' }]}>⚠️ Outside Area</Text>
                            </View>
                          )
                        ) : null}
                      </View>
                    </View>
                    <View style={styles.readOnlyCard}>
                      <Text style={styles.readOnlyPin}>📍</Text>
                      <View style={styles.readOnlyContent}>
                        <Text style={styles.readOnlyAddress}>{fullAddress}</Text>
                        <Text style={styles.readOnlyHint}>Search again above to change location.</Text>
                      </View>
                    </View>
                    {/* Unserviceable Warning Card */}
                    {coverageCheck.checked && !coverageCheck.isServiceable && (
                      <View style={styles.unserviceableAlertBox}>
                        <Text style={styles.unserviceableAlertIcon}>⚠️</Text>
                        <View style={styles.unserviceableAlertBody}>
                          <Text style={styles.unserviceableAlertTitle}>
                            Service Unavailable at PIN {coverageCheck.pin}
                          </Text>
                          <Text style={styles.unserviceableAlertText}>
                            {coverageCheck.userMessage || `Mubryx does not currently operate at PIN ${coverageCheck.pin}.`}
                          </Text>
                          <Text style={styles.unserviceableAlertNote}>
                            You may still save this address, but booking orders will be disabled here until service launches.
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>

                  {/* Landmark Input (Compulsory) */}
                  <View style={styles.fieldGroup}>
                    <View style={styles.labelWithBadge}>
                      <Text style={styles.fieldLabel}>
                        Landmark / Flat / Floor <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <View style={styles.requiredBadge}>
                        <Text style={styles.requiredBadgeText}>REQUIRED</Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.inputBox,
                        landmarkTouched && !isLandmarkValid && styles.inputBoxError,
                      ]}>
                      <TextInput
                        style={styles.textInput}
                        placeholder="e.g. Near Sola Bridge, Flat 402, 4th Floor"
                        placeholderTextColor="#94A3B8"
                        value={landmark}
                        onChangeText={(val) => {
                          setLandmark(val);
                          if (!landmarkTouched) setLandmarkTouched(true);
                        }}
                        onFocus={() => {
                          setTimeout(() => {
                            scrollViewRef.current?.scrollToEnd({ animated: true });
                          }, 150);
                        }}
                        onBlur={() => setLandmarkTouched(true)}
                      />
                    </View>
                    {landmarkTouched && !isLandmarkValid && (
                      <Text style={styles.errorText}>
                        ⚠️ Please specify house/flat/floor/landmark so the technician can reach you easily.
                      </Text>
                    )}
                  </View>

                  {/* Default switch */}
                  <View style={styles.switchRow}>
                    <View style={styles.switchTextCol}>
                      <Text style={styles.switchTitle}>Set as Default Delivery Address</Text>
                      <Text style={styles.switchSub}>Use this address automatically for future bookings</Text>
                    </View>
                    <Switch
                      value={isDefault}
                      onValueChange={setIsDefault}
                      trackColor={{ false: '#E2E8F0', true: '#2874F0' }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  {/* Save Button */}
                  <Pressable
                    style={({ pressed }) => [
                      styles.saveBtn,
                      pressed && { opacity: 0.85 },
                      !canSave && styles.saveBtnDisabled,
                    ]}
                    onPress={handleSave}
                    disabled={!canSave}>
                    <Text style={[styles.saveBtnText, !canSave && styles.saveBtnTextDisabled]}>
                      {isLandmarkValid ? 'Save & Continue' : 'Enter Landmark to Save'}
                    </Text>
                  </Pressable>
                </>
              )}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  sheetContainer: {
    maxHeight: SCREEN_HEIGHT * 0.9,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.16,
        shadowRadius: 18,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  scrollArea: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  searchIcon: {
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  predictionsBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 4,
  },
  predictionRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  predictionTextCol: {
    gap: 2,
  },
  predictionMain: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  predictionSub: {
    fontSize: 11,
    color: '#64748B',
  },
  gpsBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  gpsBtnLoading: {
    opacity: 0.8,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gpsText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2874F0',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  tagPillActive: {
    backgroundColor: '#2874F0',
    borderColor: '#2874F0',
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  tagTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  labelWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pinBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pinBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  readOnlyCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    gap: 8,
  },
  readOnlyPin: {
    fontSize: 16,
  },
  readOnlyContent: {
    flex: 1,
    gap: 3,
  },
  readOnlyAddress: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
    lineHeight: 18,
  },
  readOnlyHint: {
    fontSize: 11,
    color: '#94A3B8',
  },
  requiredStar: {
    color: '#DC2626',
    fontWeight: '700',
  },
  requiredBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  requiredBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#DC2626',
  },
  inputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputBoxError: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  errorText: {
    fontSize: 11,
    color: '#DC2626',
    lineHeight: 15,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchTextCol: {
    flex: 1,
    paddingRight: 10,
    gap: 2,
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  switchSub: {
    fontSize: 11,
    color: '#64748B',
  },
  saveBtn: {
    backgroundColor: '#2874F0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  saveBtnTextDisabled: {
    color: '#F1F5F9',
  },
  unserviceableAlertBox: {
    marginTop: 10,
    backgroundColor: '#FFFBEB',
    borderColor: '#FEF3C7',
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  unserviceableAlertIcon: {
    fontSize: 16,
    marginTop: 1,
  },
  unserviceableAlertBody: {
    flex: 1,
    gap: 3,
  },
  unserviceableAlertTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#92400E',
  },
  unserviceableAlertText: {
    fontSize: 11.5,
    color: '#B45309',
    lineHeight: 16,
  },
  unserviceableAlertNote: {
    fontSize: 10.5,
    color: '#78350F',
    fontStyle: 'italic',
    lineHeight: 14,
    marginTop: 2,
  },
});
