import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useLocation } from '@/context/LocationContext';
import type { CartItem } from '@/types/cart';

import { CartHeader } from './components/CartHeader';
import { CartItemCard } from './components/CartItemCard';
import { CartSkeleton } from './components/CartSkeleton';
import { EmptyCart } from './components/EmptyCart';
import { OrderSummaryCard } from './components/OrderSummaryCard';
import { StickyCheckoutBar } from './components/StickyCheckoutBar';
import { $variables, cartStyles } from './cart.styles';

function LocationPinIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="9" r="2.5" stroke={$variables.primary} strokeWidth={2} />
    </Svg>
  );
}

function ShieldCheckIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: cart, isLoading, refetch } = useCartQuery();
  const { removeItem, updateQuantity } = useCartMutations();
  const { address } = useLocation();

  const locationLabel =
    address?.shortLabel || address?.area || address?.city || 'Selected Location';

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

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

  const handlePullRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await Promise.allSettled([refetch()]);
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: CartItem }) => (
      <CartItemCard
        item={item}
        onRemove={(id) => removeItem.mutate({ itemId: id })}
        onUpdateQuantity={(id, qty) =>
          updateQuantity.mutate({ itemId: id, quantity: qty })
        }
      />
    ),
    [removeItem, updateQuantity]
  );

  const keyExtractor = useCallback((item: CartItem) => item.id, []);

  const CHECKOUT_BAR_HEIGHT = 80 + insets.bottom;
  const items = cart?.items || [];
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart?.summary.total || 0;

  if (isLoading && !cart) {
    return (
      <View style={cartStyles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />
        <CartHeader onBack={handleBack} itemCount={0} />
        <CartSkeleton />
      </View>
    );
  }

  if (itemCount === 0 || !cart) {
    return (
      <View style={cartStyles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />
        <CartHeader onBack={handleBack} itemCount={0} />
        <EmptyCart onExplore={handleExplore} />
        <StickyCheckoutBar total={0} itemCount={0} onCheckout={handleCheckout} />
      </View>
    );
  }

  return (
    <View style={cartStyles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />

      {/* Screen Header */}
      <CartHeader onBack={handleBack} itemCount={itemCount} />

      {/* Deliver To Strip (Amazon Style) */}
      <View style={cartStyles.deliverToStrip}>
        <View style={cartStyles.deliverToLeft}>
          <LocationPinIcon />
          <Text style={cartStyles.deliverToLabel}>Deliver to:</Text>
          <Text style={cartStyles.deliverToAddress} numberOfLines={1}>
            {locationLabel}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/checkout')} hitSlop={8}>
          <Text style={cartStyles.deliverToChangeText}>Select Address</Text>
        </Pressable>
      </View>

      <ScrollView
        style={cartStyles.scroll}
        contentContainerStyle={[
          cartStyles.scrollContent,
          { paddingBottom: CHECKOUT_BAR_HEIGHT + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={handlePullRefresh}
            colors={[$variables.primary]}
            tintColor={$variables.primary}
          />
        }>
        {/* Flipkart / Amazon Trust Reassurance Banner */}
        <View style={cartStyles.guaranteeStrip}>
          <ShieldCheckIcon />
          <Text style={cartStyles.guaranteeStripText}>
            Doorstep Service • Verified Professionals • 30-Day Guarantee
          </Text>
        </View>

        {/* Cart Items List */}
        <FlatList
          data={cart.items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          scrollEnabled={false}
        />

        {/* Flipkart Order Summary / Price Details */}
        <OrderSummaryCard items={cart.items} summary={cart.summary} />
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      <StickyCheckoutBar
        total={total}
        itemCount={itemCount}
        onCheckout={handleCheckout}
        disabled={itemCount === 0}
      />
    </View>
  );
}
