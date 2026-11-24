import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { $variables, checkoutStyles } from '../../checkout.styles';

function LockIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"
        stroke={$variables.white}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        stroke={$variables.white}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ArrowRightIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12h14M12 5l7 7-7 7"
        stroke={$variables.white}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface BottomBookingBarProps {
  grandTotal: number;
  itemCount: number;
  couponDiscount: number;
  isAddressServiceable?: boolean;
  onConfirm: () => void;
  onOpenBreakdown?: () => void;
}

export const BottomBookingBar = memo(function BottomBookingBar({
  grandTotal,
  itemCount,
  couponDiscount,
  isAddressServiceable = true,
  onConfirm,
  onOpenBreakdown,
}: BottomBookingBarProps) {
  const insets = useSafeAreaInsets();
  const hasItems = itemCount > 0;

  return (
    <View style={[checkoutStyles.bottomBarWrapper, { paddingBottom: insets.bottom + 10 }]}>
      <View style={checkoutStyles.bottomBarContent}>
        {/* Left: Total Price & Breakdown trigger */}
        <Pressable
          style={checkoutStyles.bottomPriceCol}
          onPress={hasItems ? onOpenBreakdown : undefined}
          hitSlop={6}>
          <View style={checkoutStyles.bottomPriceLabelRow}>
            <Text style={checkoutStyles.bottomPriceLabel}>Total Amount</Text>
            {hasItems && (
              <Text style={checkoutStyles.bottomViewBillLink}>• View Bill</Text>
            )}
          </View>

          <View style={checkoutStyles.bottomPriceRow}>
            <Text style={checkoutStyles.bottomPriceValue}>
              {hasItems ? `₹${grandTotal}` : '—'}
            </Text>
            {couponDiscount > 0 && (
              <Text style={checkoutStyles.bottomSavingsTag}>
                (Saved ₹{couponDiscount})
              </Text>
            )}
          </View>
        </Pressable>

        {/* Right: Primary Checkout CTA */}
        <Pressable
          style={({ pressed }) => [
            checkoutStyles.bottomCtaBtn,
            (!hasItems || !isAddressServiceable) && {
              backgroundColor: !isAddressServiceable ? '#EF4444' : undefined,
            },
            !hasItems && checkoutStyles.bottomCtaBtnDisabled,
            pressed && { opacity: 0.85 },
          ]}
          onPress={hasItems ? onConfirm : undefined}
          disabled={!hasItems}
          accessibilityRole="button"
          accessibilityLabel="Confirm booking">
          <LockIcon />
          <Text style={checkoutStyles.bottomCtaBtnText}>
            {!isAddressServiceable ? 'Outside Service Area' : 'Confirm Order'}
          </Text>
          <ArrowRightIcon />
        </Pressable>
      </View>
    </View>
  );
});
