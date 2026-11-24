import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SavedAddress } from '@/types/address';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface AddressSelectorHandle {
  present: () => void;
  dismiss: () => void;
}

interface SavedAddressSelectorSheetProps {
  addresses: SavedAddress[];
  selectedAddressId: string | null;
  onSelectAddress: (address: SavedAddress) => void;
  onSetDefaultAddress?: (id: string) => void;
  onAddNewAddress: () => void;
  onClose: () => void;
}

const LABEL_ICONS: Record<string, string> = {
  Home: '🏠',
  Office: '🏢',
  Other: '📍',
};

export const SavedAddressSelectorSheet = forwardRef<AddressSelectorHandle, SavedAddressSelectorSheetProps>(
  function SavedAddressSelectorSheet(
    { addresses, selectedAddressId, onSelectAddress, onSetDefaultAddress, onAddNewAddress, onClose },
    ref
  ) {
    const insets = useSafeAreaInsets();
    const [visible, setVisible] = useState(false);

    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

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

    const handleSelect = (item: SavedAddress) => {
      onSelectAddress(item);
      if (onSetDefaultAddress && !item.isDefault) {
        onSetDefaultAddress(item.id);
      }
      animateOut();
    };

    const handleAdd = () => {
      animateOut(() => {
        onAddNewAddress();
      });
    };

    if (!visible) return null;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => animateOut()}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => animateOut()}>
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.sheetContainer,
              { paddingBottom: insets.bottom + 16 },
              { transform: [{ translateY: slideAnim }] },
            ]}>
            {/* Top Indicator */}
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Select Delivery Address</Text>
                <Text style={styles.subtitle}>Where should our technician perform the service?</Text>
              </View>
              <Pressable style={styles.closeBtn} onPress={() => animateOut()} hitSlop={8}>
                <Text style={styles.closeBtnText}>✕</Text>
              </Pressable>
            </View>

            {/* Address List */}
            <ScrollView
              style={styles.scrollArea}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled">
              <View style={styles.addressList}>
                {addresses.map((item) => {
                  const isSelected = item.id === selectedAddressId;
                  const icon = LABEL_ICONS[item.label] || '📍';

                  return (
                    <Pressable
                      key={item.id}
                      style={({ pressed }) => [
                        styles.addressCard,
                        isSelected && styles.addressCardSelected,
                        pressed && { opacity: 0.85 },
                      ]}
                      onPress={() => handleSelect(item)}>
                      {/* Radio Indicator */}
                      <View style={styles.radioOuter}>
                        {isSelected ? (
                          <View style={styles.radioSelectedInner}>
                            <View style={styles.radioDot} />
                          </View>
                        ) : (
                          <View style={styles.radioUnselected} />
                        )}
                      </View>

                      {/* Content */}
                      <View style={styles.cardContent}>
                        <View style={styles.labelRow}>
                          <Text style={styles.iconText}>{icon}</Text>
                          <Text style={[styles.labelTitle, isSelected && styles.labelTitleSelected]}>
                            {item.label}
                          </Text>
                          {item.isDefault ? (
                            <View style={styles.defaultBadge}>
                              <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                            </View>
                          ) : (
                            onSetDefaultAddress && (
                              <Pressable
                                style={styles.setDefaultLink}
                                onPress={() => onSetDefaultAddress(item.id)}
                                hitSlop={8}>
                                <Text style={styles.setDefaultLinkText}>Set Default</Text>
                              </Pressable>
                            )
                          )}
                          {item.isServiceable === false || item.serviceabilityStatus === 'UNAVAILABLE' ? (
                            <View style={styles.unserviceableBadge}>
                              <Text style={styles.unserviceableBadgeText}>⚠️ Outside Service Area</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.addressText} numberOfLines={3}>
                          {item.completeAddress || item.address}
                          {item.landmark ? ` (Near ${item.landmark})` : ''}
                        </Text>
                        {(item.isServiceable === false || item.serviceabilityStatus === 'UNAVAILABLE') && (
                          <View style={styles.unserviceableNoteBox}>
                            <Text style={styles.unserviceableNoteText}>
                              ⚠️ {item.serviceabilityWarning || 'Mubryx does not currently service this address.'}
                            </Text>
                          </View>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {/* Add New Address Button */}
              <Pressable
                style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}
                onPress={handleAdd}>
                <Text style={styles.addBtnIcon}>+</Text>
                <Text style={styles.addBtnText}>Add New Address</Text>
              </Pressable>
            </ScrollView>
          </Animated.View>
        </View>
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
    maxHeight: SCREEN_HEIGHT * 0.82,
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
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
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
  },
  addressList: {
    gap: 12,
    marginBottom: 16,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  addressCardSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2874F0',
  },
  radioOuter: {
    marginTop: 3,
  },
  radioSelectedInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2874F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2874F0',
  },
  radioUnselected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  cardContent: {
    flex: 1,
    gap: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconText: {
    fontSize: 16,
  },
  labelTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  labelTitleSelected: {
    color: '#2874F0',
  },
  defaultBadge: {
    backgroundColor: '#2874F0',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  defaultBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  setDefaultLink: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  setDefaultLinkText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2874F0',
  },
  addressText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#2874F0',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 6,
  },
  addBtnIcon: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2874F0',
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2874F0',
  },
  unserviceableBadge: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  unserviceableBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#DC2626',
  },
  unserviceableNoteBox: {
    marginTop: 4,
    backgroundColor: '#FFFBEB',
    borderColor: '#FEF3C7',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  unserviceableNoteText: {
    fontSize: 11,
    color: '#B45309',
    fontWeight: '500',
  },
});
