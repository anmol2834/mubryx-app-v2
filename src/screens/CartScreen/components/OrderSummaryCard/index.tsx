import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import type { CartItem, CartSummary } from '@/types/cart';
import { $variables, cartStyles } from '../../cart.styles';

function ShieldIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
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

function ClockIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={$variables.primary} strokeWidth={2} />
      <Polyline
        points="12,7 12,12 15,15"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface OrderSummaryCardProps {
  items: CartItem[];
  summary: CartSummary;
}

export const OrderSummaryCard = memo(function OrderSummaryCard({
  items,
  summary,
}: OrderSummaryCardProps) {
  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={cartStyles.summaryCard}>
      {/* Header (Flipkart "PRICE DETAILS" style) */}
      <View style={cartStyles.summaryHeader}>
        <Text style={cartStyles.summaryTitle}>
          Price Details ({totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'})
        </Text>
        <Text style={cartStyles.summaryCountBadge}>Verified Pricing</Text>
      </View>

      {/* Breakdown Rows */}
      <View style={cartStyles.summaryRow}>
        <Text style={cartStyles.summaryLabel}>Base Price ({totalItemsCount} items)</Text>
        <Text style={cartStyles.summaryValue}>₹{summary.subtotal}</Text>
      </View>

      {summary.discount > 0 && (
        <View style={cartStyles.summaryRow}>
          <Text style={[cartStyles.summaryLabel, { color: $variables.success }]}>
            Discount Savings
          </Text>
          <Text style={cartStyles.summaryDiscountText}>-₹{summary.discount}</Text>
        </View>
      )}

      <View style={cartStyles.summaryRow}>
        <Text style={cartStyles.summaryLabel}>Taxes & GST (18%)</Text>
        <Text style={cartStyles.summaryValue}>₹{summary.tax}</Text>
      </View>

      <View style={cartStyles.summaryRow}>
        <Text style={cartStyles.summaryLabel}>Doorstep Visiting Fee</Text>
        <Text style={cartStyles.summaryFreeText}>FREE</Text>
      </View>

      {/* Total Row */}
      <View style={cartStyles.summaryTotalRow}>
        <Text style={cartStyles.summaryTotalLabel}>Total Amount</Text>
        <Text style={cartStyles.summaryTotalValue}>₹{summary.total}</Text>
      </View>

      {/* Savings Strip */}
      {summary.discount > 0 && (
        <View style={cartStyles.summarySavingsStrip}>
          <Text style={cartStyles.summarySavingsStripText}>
            🎉 You will save ₹{summary.discount} on this order!
          </Text>
        </View>
      )}

      {/* Trust Reassurance Badges */}
      <View style={cartStyles.trustRow}>
        <View style={cartStyles.trustItem}>
          <ShieldIcon />
          <Text style={cartStyles.trustText}>30-Day Warranty</Text>
        </View>
        <View style={cartStyles.trustItem}>
          <CheckIcon />
          <Text style={cartStyles.trustText}>Verified Pros</Text>
        </View>
        <View style={cartStyles.trustItem}>
          <ClockIcon />
          <Text style={cartStyles.trustText}>On-Time Guarantee</Text>
        </View>
      </View>
    </View>
  );
});
