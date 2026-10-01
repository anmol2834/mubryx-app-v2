import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { styles } from '../../serviceDetail.styles';

function ArrowRight() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12h14M12 5l7 7-7 7"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface BottomBookingBarProps {
  selectedCount: number;
  totalPrice: number;
  onContinue: () => void;
}

export const BottomBookingBar = memo(function BottomBookingBar({
  selectedCount,
  totalPrice,
  onContinue,
}: BottomBookingBarProps) {
  const insets = useSafeAreaInsets();
  const hasSelection = selectedCount > 0;

  return (
    <View style={[styles.bottomBarWrapper, { paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.bottomBarRow}>
        <View>
          <Text style={styles.bottomBarCount}>
            {hasSelection
              ? `${selectedCount} ${selectedCount === 1 ? 'service' : 'services'} selected`
              : 'No service selected'}
          </Text>
          <Text style={styles.bottomBarPrice}>
            {hasSelection ? `₹${totalPrice}` : '—'}
          </Text>
        </View>

        <Pressable
          style={[
            styles.bottomBarBtn,
            !hasSelection && styles.bottomBarBtnDisabled,
          ]}
          onPress={hasSelection ? onContinue : undefined}
          accessibilityRole="button"
          accessibilityLabel="Continue to checkout">
          <Text style={styles.bottomBarBtnText}>Continue</Text>
          <ArrowRight />
        </Pressable>
      </View>
    </View>
  );
});
