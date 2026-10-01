import { memo, useCallback, useEffect, useRef } from 'react';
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
import Svg, { Path } from 'react-native-svg';
import type { CartItem } from '@/types/cart';
import { $variables, checkoutStyles } from '../../checkout.styles';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_H * 0.74;

function ReceiptIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8 8h8M8 12h8M8 16h5"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface PriceBreakdownModalProps {
  visible: boolean;
  onClose: () => void;
  items: CartItem[];
  subtotal: number;
  gst: number;
  discount: number;
  grandTotal: number;
}

const formatPrice = (val: number) =>
  Number.isInteger(val) ? `₹${val}` : `₹${val.toFixed(2)}`;

export const PriceBreakdownModal = memo(function PriceBreakdownModal({
  visible,
  onClose,
  items,
  subtotal,
  gst,
  discount,
  grandTotal,
}: PriceBreakdownModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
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
    } else {
      slideAnim.setValue(SHEET_HEIGHT);
      backdropAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SHEET_HEIGHT,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View style={[checkoutStyles.modalBackdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          checkoutStyles.modalContainer,
          { height: SHEET_HEIGHT, paddingBottom: insets.bottom + 16 },
          { transform: [{ translateY: slideAnim }] },
        ]}>
        <View style={checkoutStyles.modalDragHandleWrap}>
          <View style={checkoutStyles.modalDragHandle} />
        </View>

        <View style={checkoutStyles.modalHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ReceiptIcon />
            <Text style={checkoutStyles.modalHeaderTitle}>Price Breakdown</Text>
          </View>
          <Pressable style={checkoutStyles.modalCloseBtn} onPress={handleClose} hitSlop={8}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: $variables.textSecondary }}>✕</Text>
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Selected Services breakdown */}
          <Text style={styles.sectionHeaderTitle}>Selected Services ({items.length})</Text>
          <View style={styles.cardBox}>
            {items.map((item, idx) => {
              const name = item.service?.title || (item as any).title || 'Service';
              const price = (item.pricing?.unitPrice ?? item.unitPrice ?? 0) * (item.quantity || 1);
              return (
                <View key={item.id || idx} style={styles.itemRow}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {name} {item.quantity > 1 ? `× ${item.quantity}` : ''}
                  </Text>
                  <Text style={styles.itemPrice}>{formatPrice(price)}</Text>
                </View>
              );
            })}
          </View>

          {/* Detailed Calculations (Flipkart order summary style) */}
          <Text style={[styles.sectionHeaderTitle, { marginTop: 16 }]}>Bill Details</Text>
          <View style={styles.cardBox}>
            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>Item Total (Base Price)</Text>
              <Text style={checkoutStyles.billValue}>{formatPrice(subtotal)}</Text>
            </View>

            {discount > 0 && (
              <View style={checkoutStyles.billRow}>
                <Text style={[checkoutStyles.billLabel, { color: $variables.success }]}>
                  Coupon Savings
                </Text>
                <Text style={[checkoutStyles.billValue, checkoutStyles.billSavingsText]}>
                  -{formatPrice(discount)}
                </Text>
              </View>
            )}

            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>Taxes & GST (18%)</Text>
              <Text style={checkoutStyles.billValue}>{formatPrice(gst)}</Text>
            </View>

            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>Technician Visiting Fee</Text>
              <Text style={[checkoutStyles.billValue, { color: $variables.success }]}>FREE</Text>
            </View>

            <View style={checkoutStyles.billTotalRow}>
              <Text style={checkoutStyles.billTotalLabel}>Total Amount Payable</Text>
              <Text style={checkoutStyles.billTotalValue}>{formatPrice(grandTotal)}</Text>
            </View>

            {discount > 0 && (
              <View style={checkoutStyles.billSavingsStrip}>
                <Text style={checkoutStyles.billSavingsStripText}>
                  🎉 You are saving {formatPrice(discount)} on this booking!
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.sheetFooter}>
          <Pressable style={styles.gotItBtn} onPress={handleClose}>
            <Text style={styles.gotItBtnText}>Got It</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  cardBox: {
    backgroundColor: $variables.surface,
    borderRadius: $variables.radiusMd,
    padding: 14,
    borderWidth: 1,
    borderColor: $variables.border,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    color: $variables.textPrimary,
    fontWeight: '500',
    paddingRight: 8,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  sheetFooter: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
  },
  gotItBtn: {
    backgroundColor: $variables.navy,
    borderRadius: $variables.radiusLg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.white,
  },
});
