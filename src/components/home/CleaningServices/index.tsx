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
              cachePolicy="disk"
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
      {/* ── 1. Hero Banner ── */}
      <View style={styles.heroBannerWrap}>
        <View style={styles.heroCard}>
          {/* Top Sparkling Badge */}
          <View style={styles.badgeRow}>
            <View style={styles.badgePill}>
              <Svg width={12} height={12} viewBox="0 0 24 24" fill="#0052CC">
                <Polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </Svg>
              <Text style={styles.badgeText}>MUBRYX CLEAN • SPARKLE GUARANTEED</Text>
            </View>
          </View>

          {/* Headline & Subtitle */}
          <Text style={styles.heroTitle}>Expert Home & Commercial Cleaning</Text>
          <Text style={styles.heroSubtitle}>
            Hospital-grade eco-friendly sanitization, spotless surfaces, and verified deep cleaning pros.
          </Text>

          {/* 3 Value Proposition Features */}
          <View style={styles.featuresRow}>
            {/* Feature 1 */}
            <View style={styles.featureItem}>
              <View style={[styles.featureIconWrap, { backgroundColor: '#ECFDF5' }]}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <Path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </Svg>
              </View>
              <View>
                <Text style={styles.featureTitle}>Eco-Friendly</Text>
                <Text style={styles.featureDesc}>Safe Chemicals</Text>
              </View>
            </View>

            {/* Feature 2 */}
            <View style={styles.featureItem}>
              <View style={[styles.featureIconWrap, { backgroundColor: '#EEF2FF' }]}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <Circle cx={12} cy={12} r={10} />
                  <Polyline points="12 6 12 12 16 14" />
                </Svg>
              </View>
              <View>
                <Text style={styles.featureTitle}>On-Time</Text>
                <Text style={styles.featureDesc}>Guaranteed</Text>
              </View>
            </View>

            {/* Feature 3 */}
            <View style={styles.featureItem}>
              <View style={[styles.featureIconWrap, { backgroundColor: '#FEF3C7' }]}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="#D97706">
                  <Polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </Svg>
              </View>
              <View>
                <Text style={styles.featureTitle}>100% Satisfied</Text>
                <Text style={styles.featureDesc}>Or Re-Cleaned</Text>
              </View>
            </View>
          </View>

          {/* Explore CTA Button */}
          <Pressable
            style={({ pressed }) => [styles.exploreBtn, pressed && styles.exploreBtnPressed]}
            onPress={handleExploreAll}
            accessibilityLabel="Explore Cleaning Services"
          >
            <Text style={styles.exploreBtnText}>Explore Cleaning Services</Text>
            <Text style={styles.exploreArrow}>→</Text>
          </Pressable>
        </View>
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
        {subCategories.map((item: any) => (
          <CleaningSubCategoryCard
            key={item.id}
            item={item}
            onPress={handleNavigateToSubCategory}
          />
        ))}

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
  heroCard: {
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E8EEF5',
    ...Shadow.card,
  },
  badgeRow: {
    marginBottom: Spacing.sm,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EEF6FF',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0052CC',
    letterSpacing: 0.5,
  },
  heroTitle: {
    ...Typography.h2,
    color: '#0B132B',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    ...Typography.small,
    color: '#546E7A',
    lineHeight: 19,
    marginBottom: Spacing.base,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.base,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.xs,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F4FB',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureIconWrap: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0A1628',
    lineHeight: 14,
  },
  featureDesc: {
    fontSize: 10,
    color: '#90A4AE',
    lineHeight: 12,
  },
  exploreBtn: {
    backgroundColor: '#0B132B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: Radius.full,
    gap: 8,
    ...Shadow.sm,
  },
  exploreBtnPressed: {
    backgroundColor: '#1E293B',
    opacity: 0.9,
  },
  exploreBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.white,
  },
  exploreArrow: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.white,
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
