import { Brand } from '@/constants/brand';
import { MICROWAVE_SERVICES, SERVICE_DETAIL_MAP, ServiceDetailData } from '@/constants/serviceDetail';
import type { CartItem } from '@/context/CartContext';
import { useCart } from '@/context/CartContext';
import { useServiceDetail } from '@/hooks/useServiceDetail';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { BottomBookingBar } from './components/BottomBookingBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceHeader } from './components/ServiceHeader';
import { ServiceOverview } from './components/ServiceOverview';
import { ServiceSelectionHeader } from './components/ServiceSelectionHeader';
import { TrustIndicators } from './components/TrustIndicators';

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { addItem } = useCart();

  const params = useLocalSearchParams<{ serviceId?: string }>();
  const serviceId = params.serviceId ?? 'microwave';

  const { service: apiService } = useServiceDetail(serviceId);

  // Derive page data from API if present, otherwise fallback to local static configuration
  const data: ServiceDetailData = useMemo(() => {
    const fallback = SERVICE_DETAIL_MAP[serviceId] ?? MICROWAVE_SERVICES;
    if (!apiService) return fallback;

    return {
      title: apiService.title,
      rating: String(apiService.rating),
      reviewCount: `${apiService.reviewCount}+`,
      badge: 'Verified',
      description: apiService.description,
      services: [
        {
          id: apiService.id,
          title: apiService.title,
          price: apiService.discountPrice ?? apiService.price,
          originalPrice: apiService.discountPrice ? apiService.price : undefined,
          discount: apiService.discountPrice ? 'Discount Applied' : undefined,
          rating: String(apiService.rating),
          reviewCount: `${apiService.reviewCount}`,
          duration: apiService.duration,
          features: apiService.features ?? ['Verified Professional', 'Quality Service'],
          tag: 'Best Seller',
        },
        ...fallback.services.filter((s) => s.id !== apiService.id),
      ],
    };
  }, [apiService, serviceId]);


  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleToggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const totalPrice = useMemo(() =>
    data.services
      .filter((s) => selectedIds.has(s.id))
      .reduce((sum, s) => sum + s.price, 0),
    [selectedIds, data.services]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
  }, [router]);

  // Add selected services to the global cart and navigate to checkout
  const handleContinue = useCallback(() => {
    const selectedServices = data.services.filter((s) => selectedIds.has(s.id));
    selectedServices.forEach((service) => {
      const cartItem: CartItem = { ...service, serviceDetailId: serviceId };
      addItem(cartItem);
    });
    router.push('/checkout');
  }, [data.services, selectedIds, serviceId, addItem, router]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />

      <ServiceHeader onBack={handleBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        <ServiceOverview data={data} />
        <TrustIndicators />
        <ServiceSelectionHeader
          serviceTitle={data.title}
          selectedCount={selectedIds.size}
        />

        <View style={styles.cardList}>
          {data.services.map((item, index) => (
            <ServiceCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              onToggle={handleToggle}
              index={index}
            />
          ))}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>

      <BottomBookingBar
        selectedCount={selectedIds.size}
        totalPrice={totalPrice}
        onContinue={handleContinue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    backgroundColor: Brand.white,
  },
  cardList: {
    gap: 0,
  },
  bottomPad: {
    height: 100,
  },
});
