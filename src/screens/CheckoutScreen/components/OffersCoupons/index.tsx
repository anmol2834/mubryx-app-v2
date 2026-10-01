import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path, Polyline } from 'react-native-svg';
import { $variables, checkoutStyles } from '../../checkout.styles';

function TagIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M7 7h.01" stroke={$variables.primary} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20,6 9,17 4,12"
        stroke={$variables.success}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface OffersCouponsProps {
  couponInput: string;
  couponApplied: string | null;
  couponDiscount: number;
  couponError: string | null;
  couponLoading: boolean;
  onCouponChange: (text: string) => void;
  onApply: () => void;
  onRemove: () => void;
}

export const OffersCoupons = memo(function OffersCoupons({
  couponInput,
  couponApplied,
  couponDiscount,
  couponError,
  couponLoading,
  onCouponChange,
  onApply,
  onRemove,
}: OffersCouponsProps) {
  return (
    <View style={checkoutStyles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TagIcon />
          <Text style={styles.heading}>Offers & Coupons</Text>
        </View>
      </View>

      {/* Applied Coupon State */}
      {couponApplied ? (
        <View style={checkoutStyles.appliedCouponBox}>
          <View style={checkoutStyles.appliedCouponLeft}>
            <CheckIcon />
            <View>
              <Text style={checkoutStyles.appliedCouponCode}>{couponApplied} APPLIED</Text>
              {couponDiscount > 0 && (
                <Text style={checkoutStyles.appliedCouponSaving}>
                  You save ₹{couponDiscount} on this order
                </Text>
              )}
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [
              checkoutStyles.appliedCouponRemove,
              pressed && { opacity: 0.7 },
            ]}
            onPress={onRemove}
            hitSlop={8}>
            <Text style={checkoutStyles.appliedCouponRemoveText}>Remove</Text>
          </Pressable>
        </View>
      ) : (
        /* Coupon Input Row */
        <View style={checkoutStyles.couponWrap}>
          <View style={checkoutStyles.couponInputWrap}>
            <TextInput
              style={checkoutStyles.couponInput}
              placeholder="Enter Coupon / Promo Code"
              placeholderTextColor={$variables.textMuted}
              value={couponInput}
              onChangeText={onCouponChange}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={onApply}
            />
          </View>
          <Pressable
            style={({ pressed }) => [
              checkoutStyles.couponApplyBtn,
              !couponInput.trim() && checkoutStyles.couponApplyBtnDisabled,
              pressed && { opacity: 0.8 },
            ]}
            onPress={onApply}
            disabled={!couponInput.trim() || couponLoading}>
            {couponLoading ? (
              <ActivityIndicator size="small" color={$variables.white} />
            ) : (
              <Text style={checkoutStyles.couponApplyBtnText}>Apply</Text>
            )}
          </Pressable>
        </View>
      )}

      {/* Error Notice */}
      {couponError && !couponApplied && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {couponError}</Text>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heading: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  errorBox: {
    marginTop: 8,
    backgroundColor: $variables.errorSoft,
    padding: 8,
    borderRadius: $variables.radiusSm,
  },
  errorText: {
    fontSize: 12,
    color: $variables.error,
    fontWeight: '600',
  },
});
