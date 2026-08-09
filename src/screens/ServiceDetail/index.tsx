import { Brand } from '@/constants/brand';
import { ServiceDetailData, ServiceItem } from '@/constants/serviceDetail';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useServicesQuery } from '@/hooks/queries/useServicesQuery';
import { useCategory } from '@/hooks/useCategory';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View, Alert } from 'react-native';
import { BottomBookingBar } from './components/BottomBookingBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceHeader } from './components/ServiceHeader';
import { ServiceOverview } from './components/ServiceOverview';
import { ServiceSelectionHeader } from './components/ServiceSelectionHeader';
import { TrustIndicators } from './components/TrustIndicators';
export default function ServiceDetailScreen() {
  const router = useRouter();
  const { addItem } = useCartMutations();
  const params = useLocalSearchParams<{ categoryId?: string, slug?: string }>();
  const categoryId = params.categoryId;
  const slug = params.slug ?? 'microwave';
  if (!categoryId) {
  }
  const { data: apiServices = [], refetch } = useServicesQuery({ categoryId });
  const { category: apiCategory } = useCategory(categoryId);
  const data: ServiceDetailData = useMemo(() => {
    const fallbackTitle = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const title = apiCategory?.name ?? fallbackTitle;
    const description = apiCategory?.description ?? `Professional ${fallbackTitle} services by certified technicians.`;
    const image = apiCategory?.image;
    const bgColor = apiCategory?.bgColor ?? '#EEF6FF';
    const mappedServices: ServiceItem[] = apiServices.map(apiService => ({
      id: apiService.id,
      name: apiService.title,
      description: apiService.description,
      rating: String(apiService.rating),
      reviewCount: `${apiService.reviewCount}`,
      duration: apiService.duration,
      price: apiService.discountPrice ?? apiService.price,
      originalPrice: apiService.discountPrice ? apiService.price : undefined,
      successHighlight: '30-Day Warranty Included',
      image: apiService.image,
    }));
    const finalData = {
      id: categoryId ?? slug,
      title,
      category: title,
      description,
      image,
      bgColor,
      services: mappedServices,
    };
    return finalData;
  }, [apiServices, slug, categoryId, apiCategory]);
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
    let has404Error = false;
    for (const service of selectedServices) {
      try {
        await addItem.mutateAsync({ serviceId: service.id, quantity: 1 });
      } catch (err: any) {
        if (err?.statusCode === 404 || err?.apiError?.statusCode === 404) {
          has404Error = true;
          break; // Stop adding more if we know the catalog is stale
        }
      }
    }
    if (has404Error) {
      Alert.alert(
        'Service Catalog Updated',
        'Some of the services you selected are no longer available. We have refreshed the catalog, please select your services again.',
        [{ text: 'OK' }]
      );
      setSelectedIds(new Set());
      refetch();
      return;
    }
    router.push('/cart');
  }, [data.services, selectedIds, addItem, router, refetch]);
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
