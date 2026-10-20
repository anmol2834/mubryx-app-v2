import { Brand } from '@/constants/brand';
import { ServiceDetailData, ServiceItem } from '@/constants/serviceDetail';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { useServicesQuery } from '@/hooks/queries/useServicesQuery';
import { useCategory } from '@/hooks/useCategory';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomBookingBar } from './components/BottomBookingBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceHeader } from './components/ServiceHeader';
import { ServiceOverview } from './components/ServiceOverview';
import { ServiceSelectionHeader } from './components/ServiceSelectionHeader';
import { TrustIndicators } from './components/TrustIndicators';
import { CardSkeleton } from './components/ServiceDetailSkeleton';
import { ServiceReviewsModal } from '@/components/review/ServiceReviewsModal';
import { styles } from './serviceDetail.styles';

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { data: cart } = useCartQuery();
  const { addItem, removeItem } = useCartMutations();

  const [selectedServiceForReviews, setSelectedServiceForReviews] = useState<ServiceItem | null>(null);
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const [pendingToggles, setPendingToggles] = useState<Record<string, boolean>>({});

  const handleViewReviews = useCallback((serviceItem: ServiceItem) => {
    setSelectedServiceForReviews(serviceItem);
  }, []);

  const params = useLocalSearchParams<{
    categoryId?: string;
    categoryName?: string;
    slug?: string;
    subCategorySlug?: string;
    subCategoryId?: string;
    subCategoryName?: string;
    subCategoryImage?: string;
    subCategoryDesc?: string;
  }>();

  // Normalize route params safely whether single string or array
  const rawCategoryId = Array.isArray(params.categoryId) ? params.categoryId[0] : params.categoryId;
  const rawCategoryName = Array.isArray(params.categoryName) ? params.categoryName[0] : params.categoryName;
  const rawSlug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const rawSubCategorySlug = Array.isArray(params.subCategorySlug) ? params.subCategorySlug[0] : params.subCategorySlug;
  const rawSubCategoryId = Array.isArray(params.subCategoryId) ? params.subCategoryId[0] : params.subCategoryId;
  const rawSubCategoryName = Array.isArray(params.subCategoryName) ? params.subCategoryName[0] : params.subCategoryName;
  const rawSubCategoryImage = Array.isArray(params.subCategoryImage) ? params.subCategoryImage[0] : params.subCategoryImage;
  const rawSubCategoryDesc = Array.isArray(params.subCategoryDesc) ? params.subCategoryDesc[0] : params.subCategoryDesc;

  const categoryId = rawCategoryId || rawSlug;
  const effectiveCategory = categoryId;
  const slug = rawSlug ?? rawCategoryId ?? 'microwave';
  const subCategorySlug = rawSubCategorySlug?.trim() || undefined;
  const subCategoryId = rawSubCategoryId?.trim() || undefined;

  const {
    data: apiServices = [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useServicesQuery({
    categoryId: effectiveCategory,
    categorySlug: slug,
    subCategorySlug,
    subCategoryId,
    limit: 12,
  });

  const handlePullRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await Promise.allSettled([refetch()]);
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refetch]);

  const { category: apiCategory } = useCategory(effectiveCategory);

  const data: ServiceDetailData = useMemo(() => {
    const fallbackTitle = slug
      .split('-')
      .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    const subCategoryTitle = rawSubCategoryName || (subCategorySlug
      ? subCategorySlug
          .split('-')
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
      : null);

    const baseTitle = rawCategoryName ?? apiCategory?.name ?? fallbackTitle;
    const title = subCategoryTitle ? `${subCategoryTitle}` : baseTitle;
    const description =
      rawSubCategoryDesc ?? apiCategory?.description ?? `Professional ${title} services by certified technicians.`;
    const image = rawSubCategoryImage
      ? getCategoryAssetSource(rawSubCategoryImage, subCategorySlug || slug, subCategoryTitle)
      : (subCategorySlug
          ? getCategoryAssetSource(null, subCategorySlug, subCategoryTitle)
          : (apiCategory?.image ? getCategoryAssetSource(apiCategory.image, slug, baseTitle) : null));
    const bgColor = apiCategory?.bgColor ?? '#EEF6FF';

    // Defensive Subcategory Filter: Ensure only services belonging to the selected subcategory are rendered
    let targetServices = apiServices;
    if (subCategoryId || subCategorySlug) {
      targetServices = apiServices.filter((svc: any) => {
        if (subCategoryId && svc.subCategoryId) {
          return svc.subCategoryId === subCategoryId;
        }
        if (subCategorySlug && svc.subCategory?.slug) {
          return svc.subCategory.slug.toLowerCase() === subCategorySlug.toLowerCase();
        }
        return svc.subCategoryId === subCategoryId;
      });
    }

    const mappedServices: (ServiceItem & { categoryId?: string; subCategorySlug?: string })[] = targetServices.map((apiService) => ({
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
      image: apiService.image || apiService.subCategory?.image,
      subCategorySlug: apiService.subCategory?.slug || subCategorySlug,
    }));

    return {
      id: categoryId ?? slug,
      title,
      category: baseTitle,
      description,
      image,
      bgColor,
      services: mappedServices,
      subCategorySlug,
      slug,
    } as ServiceDetailData;
  }, [apiServices, slug, categoryId, apiCategory, subCategorySlug, subCategoryId, rawSubCategoryName, rawCategoryName, rawSubCategoryDesc, rawSubCategoryImage]);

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
  }, [cart]);

  const selectedIds = useMemo(() => {
    const set = new Set<string>();
    for (const service of data.services) {
      if (pendingToggles[service.id] === true) {
        set.add(service.id);
      } else if (pendingToggles[service.id] === false) {
        // Pending removal
      } else if (selectedCartItemMap.has(service.id)) {
        set.add(service.id);
      }
    }
    return set;
  }, [data.services, selectedCartItemMap, pendingToggles]);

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
      setPendingToggles((prev) => ({ ...prev, [serviceId]: false }));
      const cartItemId = selectedCartItemMap.get(serviceId) || serviceId;
      removeItem.mutate(
        { itemId: cartItemId },
        {
          onSettled: () => {
            setPendingToggles((prev) => {
              const next = { ...prev };
              delete next[serviceId];
              return next;
            });
          },
        }
      );
    } else {
      setPendingToggles((prev) => ({ ...prev, [serviceId]: true }));
      const serviceObj = services.find((s: any) => s.id === serviceId);
      const exactCategoryId = (serviceObj as any)?.categoryId || categoryId;
      addItem.mutate(
        {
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
        },
        {
          onSettled: () => {
            setPendingToggles((prev) => {
              const next = { ...prev };
              delete next[serviceId];
              return next;
            });
          },
        }
      );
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

  const renderItem = useCallback(
    ({ item, index }: { item: ServiceItem; index: number }) => (
      <ServiceCard
        key={item.id}
        item={item}
        selected={selectedIds.has(item.id)}
        onToggle={handleToggle}
        onViewReviews={handleViewReviews}
        index={index}
      />
    ),
    [selectedIds, handleToggle, handleViewReviews]
  );

  const listHeader = useMemo(
    () => (
      <>
        <ServiceOverview data={data} />
        <TrustIndicators />
        <ServiceSelectionHeader serviceTitle={data.title} selectedCount={selectedIds.size} />
        {subCategorySlug && (
          <View style={localStyles.subCategoryBadgeWrap}>
            <View style={localStyles.subCategoryBadge}>
              <Text style={localStyles.subCategoryBadgeText}>Showing: {data.title}</Text>
            </View>
            <Pressable
              style={localStyles.viewAllSubCatsBtn}
              onPress={() =>
                router.push({
                  pathname: '/subcategories' as any,
                  params: { slug, categoryName: data.category },
                })
              }
              accessibilityLabel="View all subcategories">
              <Text style={localStyles.viewAllSubCatsText}>All Subcategories ›</Text>
            </Pressable>
          </View>
        )}
      </>
    ),
    [data, selectedIds.size, subCategorySlug, slug, router]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const listFooter = useMemo(
    () => (
      <View style={styles.footerContainer}>
        {isFetchingNextPage ? (
          <View style={styles.loadingMoreRow}>
            <ActivityIndicator size="small" color="#0052CC" />
            <Text style={styles.loadingMoreText}>Loading more services...</Text>
          </View>
        ) : !hasNextPage && data.services.length > 0 ? (
          <View style={styles.endOfListRow}>
            <View style={styles.endOfListLine} />
            <View style={styles.endOfListBadge}>
              <Text style={styles.endOfListBadgeText}>{"✓ You've viewed all services"}</Text>
            </View>
            <View style={styles.endOfListLine} />
          </View>
        ) : null}
        <View style={localStyles.bottomPad} />
      </View>
    ),
    [isFetchingNextPage, hasNextPage, data.services.length]
  );

  const listEmpty = useMemo(() => {
    if (isLoading && data.services.length === 0) {
      return (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      );
    }
    return (
      <View style={localStyles.emptyWrap}>
        <Text style={localStyles.emptyTitle}>No services found in this subcategory</Text>
        <Pressable
          style={localStyles.emptyBtn}
          onPress={() =>
            router.push({
              pathname: '/subcategories' as any,
              params: { slug, categoryName: data.category },
            })
          }>
          <Text style={localStyles.emptyBtnText}>Browse other subcategories</Text>
        </Pressable>
      </View>
    );
  }, [isLoading, data.services.length, slug, data.category, router]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} translucent={false} />
      <ServiceHeader onBack={handleBack} />

      <FlatList
        style={styles.scroll}
        data={data.services}
        extraData={selectedIds}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        ListEmptyComponent={listEmpty}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={handlePullRefresh}
            colors={[Brand.primary]}
            tintColor={Brand.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}
      />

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

const localStyles = StyleSheet.create({
  subCategoryBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  subCategoryBadge: {
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  subCategoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0052CC',
  },
  viewAllSubCatsBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  viewAllSubCatsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0052CC',
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: '#EEF6FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0052CC',
  },
  bottomPad: {
    height: 100,
  },
});
