import { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Line, Path } from 'react-native-svg';
import { useCartItemCount } from '@/hooks/queries/useCartQuery';
import { $variables, styles } from '../../serviceDetail.styles';

function BackArrowIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M12 19l-7-7 7-7"
        stroke={$variables.textPrimary}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CartIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"
        stroke={$variables.textPrimary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1="3"
        y1="6"
        x2="21"
        y2="6"
        stroke={$variables.textPrimary}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M16 10a4 4 0 0 1-8 0"
        stroke={$variables.textPrimary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface ServiceHeaderProps {
  onBack: () => void;
  cartCount?: number;
}

export const ServiceHeader = memo(function ServiceHeader({ onBack }: ServiceHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const itemCount = useCartItemCount();

  const handleCartPress = useCallback(() => {
    router.push('/cart');
  }, [router]);

  return (
    <View style={[styles.headerRoot, { paddingTop: insets.top + 6 }]}>
      <View style={styles.headerRow}>
        <Pressable
          style={styles.headerIconBtn}
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <BackArrowIcon />
        </Pressable>

        <Pressable
          style={styles.headerIconBtn}
          onPress={handleCartPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Cart with ${itemCount} items`}>
          <CartIcon />
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount > 9 ? '9+' : itemCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
});
