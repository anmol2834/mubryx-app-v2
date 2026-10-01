import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { $variables, cartStyles } from '../../cart.styles';

function BackArrow() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M12 5l-7 7 7 7"
        stroke={$variables.textPrimary}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LockIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface CartHeaderProps {
  onBack: () => void;
  itemCount: number;
}

export const CartHeader = memo(function CartHeader({
  onBack,
  itemCount,
}: CartHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[cartStyles.headerContainer, { paddingTop: insets.top + 6 }]}>
      <Pressable
        style={({ pressed }) => [
          cartStyles.headerBackBtn,
          pressed && { opacity: 0.7 },
        ]}
        onPress={onBack}
        accessibilityLabel="Go back"
        accessibilityRole="button"
        hitSlop={8}>
        <BackArrow />
      </Pressable>

      <View style={cartStyles.headerCenter}>
        <Text style={cartStyles.headerTitle}>
          My Cart {itemCount > 0 ? `(${itemCount})` : ''}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
          <LockIcon />
          <Text style={cartStyles.headerSub}>100% Secure Checkout</Text>
        </View>
      </View>

      <View style={cartStyles.headerSpacer} />
    </View>
  );
});
