import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Path } from 'react-native-svg';
import { $variables, cartStyles } from '../../cart.styles';

function CartIllustration() {
  return (
    <Svg width={46} height={46} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"
        stroke={$variables.textMuted}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1="3"
        y1="6"
        x2="21"
        y2="6"
        stroke={$variables.textMuted}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M16 10a4 4 0 0 1-8 0"
        stroke={$variables.textMuted}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface EmptyCartProps {
  onExplore: () => void;
}

export const EmptyCart = memo(function EmptyCart({ onExplore }: EmptyCartProps) {
  const insets = useSafeAreaInsets();
  const BOTTOM_BAR = 88 + insets.bottom;

  return (
    <View style={[cartStyles.emptyRoot, { paddingBottom: BOTTOM_BAR + 24 }]}>
      {/* Icon Circle */}
      <View style={cartStyles.emptyIconCircle}>
        <CartIllustration />
      </View>

      <Text style={cartStyles.emptyTitle}>Your cart is empty!</Text>
      <Text style={cartStyles.emptySub}>
        Explore our doorstep appliance repair and home services now.
      </Text>

      {/* CTA */}
      <Pressable
        style={({ pressed }) => [
          cartStyles.emptyExploreBtn,
          pressed && { opacity: 0.85 },
        ]}
        onPress={onExplore}
        accessibilityLabel="Explore services"
        accessibilityRole="button">
        <Text style={cartStyles.emptyExploreBtnText}>Explore Services</Text>
      </Pressable>
    </View>
  );
});
