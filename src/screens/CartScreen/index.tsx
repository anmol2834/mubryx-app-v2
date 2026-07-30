import { Brand, Spacing } from '@/constants/brand';
import type { CartItem } from '@/context/CartContext';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'expo-router';
import { memo, useCallback } from 'react';
import {
    FlatList,
    ScrollView,
    StatusBar,
    StyleSheet,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartHeader } from './components/CartHeader';
import { CartItemCard } from './components/CartItemCard';
import { EmptyCart } from './components/EmptyCart';
import { OrderSummaryCard } from './components/OrderSummaryCard';
import { StickyCheckoutBar } from './components/StickyCheckoutBar';

// ─── Separator between cart item cards ───────────────────────────────────────
const ItemSeparator = memo(function ItemSeparator() {
  return <View style={{ height: Spacing.sm }} />;
});

// ─── Cart Screen ──────────────────────────────────────────────────────────────

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, itemCount, subtotal, visitFee, total, removeItem } = useCart();

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  const handleCheckout = useCallback(() => {
    router.push('/checkout');
  }, [router]);

  const handleExplore = useCallback(() => {
    router.replace('/');
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: CartItem }) => (
      <CartItemCard item={item} onRemove={removeItem} />
    ),
    [removeItem]
  );

  const keyExtractor = useCallback((item: CartItem) => item.id, []);

  // Bottom padding so last item isn't hidden behind the checkout bar
  const CHECKOUT_BAR_HEIGHT = 88 + insets.bottom;

  if (itemCount === 0) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
        <CartHeader onBack={handleBack} itemCount={0} />
        <EmptyCart onExplore={handleExplore} />
        <StickyCheckoutBar total={total} itemCount={itemCount} onCheckout={handleCheckout} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />

      <CartHeader onBack={handleBack} itemCount={itemCount} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: CHECKOUT_BAR_HEIGHT + Spacing.base },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* Order summary is always first */}
        <OrderSummaryCard
          items={items}
          subtotal={subtotal}
          visitFee={visitFee}
          total={total}
        />

        {/* Section gap */}
        <View style={styles.sectionGap} />

        {/* Cart items list */}
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          scrollEnabled={false}
          removeClippedSubviews={false}
          style={styles.list}
        />
      </ScrollView>

      <StickyCheckoutBar total={total} itemCount={itemCount} onCheckout={handleCheckout} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.offWhite,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.base,
  },
  sectionGap: {
    height: Spacing.base,
  },
  list: {
    flexGrow: 0,
  },
});
