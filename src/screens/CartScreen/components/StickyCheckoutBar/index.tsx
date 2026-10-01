import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { $variables, cartStyles } from '../../cart.styles';

function ChevronRight() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke={$variables.white}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface StickyCheckoutBarProps {
  total: number;
  itemCount: number;
  onCheckout: () => void;
  disabled?: boolean;
}

export const StickyCheckoutBar = memo(function StickyCheckoutBar({
  total,
  itemCount,
  onCheckout,
  disabled,
}: StickyCheckoutBarProps) {
  const insets = useSafeAreaInsets();
  const hasItems = itemCount > 0 && !disabled;

  return (
    <View style={[cartStyles.bottomBarWrapper, { paddingBottom: insets.bottom + 10 }]}>
      <View style={cartStyles.bottomBarContent}>
        {/* Left: Total Price */}
        <View style={cartStyles.bottomPriceCol}>
          <Text style={cartStyles.bottomPriceLabel}>Total Amount</Text>
          <Text style={cartStyles.bottomPriceValue}>
            {hasItems ? `₹${total}` : '—'}
          </Text>
        </View>

        {/* Right: Place Order CTA */}
        <Pressable
          style={({ pressed }) => [
            cartStyles.bottomCtaBtn,
            !hasItems && cartStyles.bottomCtaBtnDisabled,
            pressed && { opacity: 0.85 },
          ]}
          onPress={hasItems ? onCheckout : undefined}
          disabled={!hasItems}
          accessibilityLabel="Proceed to checkout"
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasItems }}>
          <Text style={cartStyles.bottomCtaBtnText}>Place Order</Text>
          <ChevronRight />
        </Pressable>
      </View>
    </View>
  );
});
