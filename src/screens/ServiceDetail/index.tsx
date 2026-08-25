import { Brand } from '@/constants/brand';
import { ServiceDetailData, ServiceItem } from '@/constants/serviceDetail';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { useServicesQuery } from '@/hooks/queries/useServicesQuery';
import { useCategory } from '@/hooks/useCategory';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { BottomBookingBar } from './components/BottomBookingBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceHeader } from './components/ServiceHeader';
import { ServiceOverview } from './components/ServiceOverview';
import { ServiceSelectionHeader } from './components/ServiceSelectionHeader';
import { TrustIndicators } from './components/TrustIndicators';
import { ServiceDetailSkeleton } from './components/ServiceDetailSkeleton';
import { ServiceReviewsModal } from '@/components/review/ServiceReviewsModal';

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { data: cart } = useCartQuery();
  const { addItem, removeItem } = useCartMutations();

  const [selectedServiceForReviews, setSelectedServiceForReviews] = useState<ServiceItem | null>(null);

  const handleViewReviews = useCallback((serviceItem: ServiceItem) => {
    setSelectedServiceForReviews(serviceItem);
  }, []);

  const params = useLocalSearchParams<{ categoryId?: string; slug?: string }>();
  const categoryId = params.categoryId || params.slug;
  const effectiveCategory = categoryId;
  const slug = params.slug ?? params.categoryId ?? 'microwave';

  const {
    data: apiServices = [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isRefetching,
    refetch,
  } = useServicesQuery({ categoryId: effectiveCategory });

  const { category: apiCategory } = useCategory(effectiveCategory);

  const handleScroll = useCallback(
    (event: any) => {
      if (!hasNextPage || isFetchingNextPage) return;
      const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
      const paddingToBottom = 200;
      const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
      if (isCloseToBottom) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  const data: ServiceDetailData = useMemo(() => {
    const fallbackTitle = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const title = apiCategory?.name ?? fallbackTitle;
    const description =
      apiCategory?.description ?? `Professional ${fallbackTitle} services by certified technicians.`;
    const image = apiCategory?.image;
    const bgColor = apiCategory?.bgColor ?? '#EEF6FF';

    const mappedServices: (ServiceItem & { categoryId?: string })[] = apiServices.map((apiService) => ({
      id: apiService.id,
      categoryId: apiService.categoryId,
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

    return {
      id: categoryId ?? slug,
      title,
      category: title,
      description,
      image,
      bgColor,
      services: mappedServices,
    };
  }, [apiServices, slug, categoryId, apiCategory]);

  // Derive selected services directly from centralized cart query state (Single Source of Truth)
  const selectedCartItemMap = useMemo(() => {
    const map = new Map<string, string>(); // serviceId -> cartItemId
    if (cart?.items) {
      for (const item of cart.items) {
        map.set(item.serviceId, item.id);
        map.set(item.id, item.id);
      }
    }
    return map;
  }, [cart?.items]);

  const selectedIds = useMemo(() => {
    const set = new Set<string>();
    for (const service of data.services) {
      if (selectedCartItemMap.has(service.id)) {
        set.add(service.id);
      }
    }
    return set;
  }, [data.services, selectedCartItemMap]);

  // Mutable ref to keep latest state without breaking callback references
  const latestRef = useRef({
    services: data.services,
    selectedCartItemMap,
    selectedIds,
    categoryId: categoryId ?? apiCategory?.id ?? slug,
    addItem,
    removeItem,
  });

  useEffect(() => {
    latestRef.current = {
      services: data.services,
      selectedCartItemMap,
      selectedIds,
      categoryId: categoryId ?? apiCategory?.id ?? slug,
      addItem,
      removeItem,
    };
  });

  // 100% STABLE callback reference across all renders — preserves ServiceCard React.memo equality
  const handleToggle = useCallback((serviceId: string) => {
    const { selectedIds, selectedCartItemMap, services, categoryId, addItem, removeItem } =
      latestRef.current;
    const isCurrentlySelected = selectedIds.has(serviceId);

    if (isCurrentlySelected) {
      const cartItemId = selectedCartItemMap.get(serviceId) || serviceId;
      removeItem.mutate({ itemId: cartItemId });
    } else {
      const serviceObj = services.find((s: any) => s.id === serviceId);
      const exactCategoryId = (serviceObj as any)?.categoryId || categoryId || apiCategory?.id || slug;
      addItem.mutate({
        serviceId,
        quantity: 1,
        serviceData: {
          id: serviceObj ? serviceObj.id : serviceId,
          categoryId: exactCategoryId,
          title: serviceObj ? serviceObj.name : 'Service',
          description: serviceObj ? serviceObj.description : 'Service description',
          price: serviceObj ? serviceObj.price : 499,
          discountPrice: serviceObj ? serviceObj.originalPrice : undefined,
          image: serviceObj ? serviceObj.image : undefined,
          duration: serviceObj ? serviceObj.duration : '45 mins',
        },
      });
    }
  }, []);

  const totalPrice = useMemo(() => {
    return data.services
      .filter((s: any) => selectedIds.has(s.id))
      .reduce((sum: number, s: any) => sum + s.price, 0);
  }, [selectedIds, data.services]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
  }, [router]);

  const handleContinue = useCallback(() => {
    if (selectedIds.size === 0) return;
    router.push('/checkout');
  }, [selectedIds.size, router]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
      <ServiceHeader onBack={handleBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Brand.primary]}
            tintColor={Brand.primary}
          />
        }>
        {isLoading ? (
          <ServiceDetailSkeleton />
        ) : (
          <>
            <ServiceOverview data={data} />
            <TrustIndicators />

            <ServiceSelectionHeader serviceTitle={data.title} selectedCount={selectedIds.size} />

            <View style={styles.cardList}>
              {data.services.map((item: any, index: number) => (
                <ServiceCard
                  key={item.id}
                  item={item}
                  selected={selectedIds.has(item.id)}
                  onToggle={handleToggle}
                  onViewReviews={handleViewReviews}
                  index={index}
                />
              ))}
            </View>

            {isFetchingNextPage && (
              <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                <ActivityIndicator size="small" color={Brand.primary} />
              </View>
            )}
          </>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>

      <BottomBookingBar
        selectedCount={selectedIds.size}
        totalPrice={totalPrice}
        onContinue={handleContinue}
      />

      {selectedServiceForReviews && (
        <ServiceReviewsModal
          visible={Boolean(selectedServiceForReviews)}
          serviceId={selectedServiceForReviews.id}
          serviceTitle={selectedServiceForReviews.name}
          rating={parseFloat(selectedServiceForReviews.rating)}
          reviewCount={parseInt(selectedServiceForReviews.reviewCount, 10)}
          service={selectedServiceForReviews}
          onClose={() => setSelectedServiceForReviews(null)}
        />
      )}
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
