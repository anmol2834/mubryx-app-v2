import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useInfiniteSubCategoriesQuery } from '@/hooks/queries/useInfiniteSubCategoriesQuery';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Circle, Path, Polygon, Polyline } from 'react-native-svg';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = 210;

interface CleaningSubCategoryCardProps {
  item: any;
  onPress: (item: any) => void;
}

const CleaningSubCategoryCard = memo(function CleaningSubCategoryCard({
  item,
  onPress,
}: CleaningSubCategoryCardProps) {
  const [imgError, setImgError] = useState(false);
  const handlePress = useCallback(() => onPress(item), [item, onPress]);

  const imageSource = useMemo(
    () => getCategoryAssetSource(item.image, item.slug, item.name),
    [item.image, item.slug, item.name]
  );

  return (
    <View style={styles.cardWrap}>
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        onPress={handlePress}
        android_ripple={{ color: 'rgba(0, 82, 204, 0.08)', foreground: true }}
        accessibilityLabel={`Book ${item.name}`}
      >
        <View style={styles.imageWrap}>
          {!imgError ? (
            <ExpoImage
              source={imageSource}
              style={styles.cardImage}
              contentFit="cover"
              transition={150}
              onError={() => setImgError(true)}
            />
          ) : (
            <View style={styles.fallbackWrap}>
              <View style={styles.fallbackIconCircle}>
                <CategoryIcon slug={item.slug} size={28} color="#0052CC" />
              </View>
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardMeta}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {item.description || 'Professional cleaning service'}
            </Text>
          </View>
          <View style={styles.cardArrow}>
            <Text style={styles.arrowText}>›</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
});

export const CleaningServices = memo(function CleaningServices() {
  const router = useRouter();
  const isNavigatingRef = useRef(false);

  const {
    data: infiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteSubCategoriesQuery('cleaning-services', 6);

  const subCategories = useMemo(() => {
    if (!infiniteData?.pages) return [];
    return infiniteData.pages.flatMap((page) => {
      if (!page) return [];
      if (Array.isArray(page)) return page;
      if (Array.isArray(page.data)) return page.data;
      return [];
    });
  }, [infiniteData]);

  const handleNavigateToSubCategory = useCallback(
    (item: any) => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;

      requestAnimationFrame(() => {
        router.push({
          pathname: '/service-detail' as any,
          params: {
            slug: 'cleaning-services',
            categoryId: item.categoryId || 'cleaning-services',
            subCategorySlug: item.slug,
            subCategoryId: item.id,
          },
        });
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 500);
      });
    },
    [router]
  );

  const handleExploreAll = useCallback(() => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    requestAnimationFrame(() => {
      router.push({
        pathname: '/subcategories' as any,
        params: { slug: 'cleaning-services', categoryName: 'Cleaning Services' },
      });
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 500);
    });
  }, [router]);

  const handleScroll = useCallback(
    (e: any) => {
      if (!hasNextPage || isFetchingNextPage) return;
      const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
      if (contentOffset.x + layoutMeasurement.width >= contentSize.width - 250) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  return (
    <View style={styles.sectionContainer}>
      {/* ── 1. Hero Cleaning Service Banner ── */}
      <View style={styles.heroBannerWrap}>
        <Pressable
          style={({ pressed }) => [styles.bannerCard, pressed && styles.bannerCardPressed]}
          onPress={handleExploreAll}
          accessibilityLabel="Explore Cleaning Services Banner"
          accessibilityRole="button"
        >
          <ExpoImage
            source={require('@/assets/images/cleaning/hero-cleaning-exact.webp')}
            style={styles.bannerImage}
            contentFit="cover"
            transition={150}
          />
        </Pressable>
      </View>

      {/* ── 2. Subcategories Section Header ── */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.sectionTitle}>Popular Cleaning Services</Text>
          <Text style={styles.sectionSubtitle}>
            Top-rated specialized home & commercial cleaning
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.seeAllBtn, pressed && styles.seeAllPressed]}
          onPress={handleExploreAll}
          accessibilityLabel="See all cleaning services"
        >
          <Text style={styles.seeAllText}>See All →</Text>
        </Pressable>
      </View>

      {/* ── 3. Horizontal Scroll Track of Subcategory Cards ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        snapToInterval={CARD_W + Spacing.md}
        decelerationRate="fast"
      >
        {subCategories.length === 0 && isLoading ? (
          <>
            {[1, 2, 3].map((key) => (
              <View key={key} style={styles.cardWrap}>
                <View style={styles.card}>
                  <View style={[styles.imageWrap, { backgroundColor: '#F1F5F9' }]} />
                  <View style={styles.cardContent}>
                    <View style={styles.cardMeta}>
                      <View style={{ width: '75%', height: 14, backgroundColor: '#E2E8F0', borderRadius: 4, marginBottom: 6 }} />
                      <View style={{ width: '90%', height: 10, backgroundColor: '#F1F5F9', borderRadius: 3 }} />
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </>
        ) : (
          subCategories.map((item: any) => (
            <CleaningSubCategoryCard
              key={item.id}
              item={item}
              onPress={handleNavigateToSubCategory}
            />
          ))
        )}

        {isFetchingNextPage && (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color={Brand.primary} />
          </View>
        )}
      </ScrollView>

      {/* ── 4. Bottom View All Bar ── */}
      <View style={styles.bottomBar}>
        <Pressable
          style={({ pressed }) => [styles.viewAllBtn, pressed && styles.viewAllPressed]}
          onPress={handleExploreAll}
          accessibilityLabel="View All Cleaning Services"
        >
          <Text style={styles.viewAllText}>View All Cleaning Services</Text>
          <Text style={styles.viewAllArrow}>→</Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  sectionContainer: {
    backgroundColor: '#FAFCFF',
    paddingVertical: Spacing.base,
  },
  heroBannerWrap: {
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.base,
  },
  bannerCard: {
    width: '100%',
    height: (SCREEN_W - Spacing.screen * 2) * 0.45,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  bannerCardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },

  // ── Header ──
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
  },
  sectionSubtitle: {
    ...Typography.small,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  seeAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: Radius.sm,
  },
  seeAllPressed: {
    opacity: 0.5,
  },
  seeAllText: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '600',
  },

  // ── Scroll Track & Cards ──
  scrollContent: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  cardWrap: {
    width: CARD_W,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...Shadow.card,
  },
  card: {
    padding: 10,
    flex: 1,
    justifyContent: 'space-between',
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  imageWrap: {
    width: '100%',
    height: 135,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  fallbackWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF6FF',
  },
  fallbackIconCircle: {
    width: 50,
    height: 50,
    borderRadius: Radius.full,
    backgroundColor: Brand.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  cardMeta: {
    flex: 1,
    paddingRight: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  cardArrow: {
    width: 26,
    height: 26,
    borderRadius: Radius.full,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: -2,
  },
  loadingFooter: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Bottom Bar ──
  bottomBar: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.sm,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Brand.white,
    borderWidth: 1.2,
    borderColor: Brand.primary,
    borderRadius: Radius.full,
    paddingVertical: 11,
  },
  viewAllPressed: {
    backgroundColor: Brand.primarySoft,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.primary,
  },
  viewAllArrow: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.primary,
  },
});
