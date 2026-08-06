import { Brand } from '@/constants/brand';
import { MICROWAVE_SERVICES, SERVICE_DETAIL_MAP, SVGTYPE_TO_SERVICE_ID, ServiceDetailData, ServiceItem } from '@/constants/serviceDetail';
import type { CartItem } from '@/types/cart';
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
  const rawServiceId = params.serviceId ?? 'microwave';
  const mappedServiceId = SVGTYPE_TO_SERVICE_ID[rawServiceId] ?? rawServiceId;

  const { service: apiService } = useServiceDetail(mappedServiceId);

  // Derive page data from API if present, otherwise fallback to local static configuration
  const data: ServiceDetailData = useMemo(() => {
    const fallback = SERVICE_DETAIL_MAP[mappedServiceId] ?? SERVICE_DETAIL_MAP[rawServiceId] ?? MICROWAVE_SERVICES;
    if (!apiService) return fallback;

    const mainServiceItem: ServiceItem = {
      id: apiService.id,
      name: apiService.title,
      description: apiService.description,
      rating: String(apiService.rating),
      reviewCount: `${apiService.reviewCount}`,
      duration: apiService.duration,
      price: apiService.discountPrice ?? apiService.price,
      originalPrice: apiService.discountPrice ? apiService.price : undefined,
      successHighlight: '30-Day Warranty Included',
      image: fallback.image,
    };

    return {
      id: apiService.id,
      title: apiService.title,
      category: apiService.category?.name ?? fallback.category,
      description: apiService.description,
      image: fallback.image,
      bgColor: fallback.bgColor,
      services: [
        mainServiceItem,
        ...fallback.services.filter((s) => s.id !== apiService.id),
      ],
    };
  }, [apiService, mappedServiceId, rawServiceId]);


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
      .filter((s: any) => selectedIds.has(s.id))
      .reduce((sum: number, s: any) => sum + s.price, 0),
    [selectedIds, data.services]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
  }, [router]);

  // Add selected services to the cart and navigate to cart
  const handleContinue = useCallback(async () => {
    const selectedServices = data.services.filter((s: any) => selectedIds.has(s.id));
    console.log('[ServiceDetail] handleContinue selectedServices:', selectedServices);
    for (const service of selectedServices) {
      console.log('[ServiceDetail] Adding item to cart via addItem:', service.id);
      const success = await addItem({ serviceId: service.id, quantity: 1 });
      console.log('[ServiceDetail] addItem result for', service.id, ':', success);
    }
    router.push('/cart');
  }, [data.services, selectedIds, addItem, router]);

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
          {data.services.map((item: any, index: number) => (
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
