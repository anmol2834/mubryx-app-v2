import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useCategoriesQuery } from '@/hooks/queries/useCategoriesQuery';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useMemo, useRef } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';

const { width: SCREEN_W } = Dimensions.get('window');
const GRID_GAP = Spacing.md;
const CARD_W = (SCREEN_W - Spacing.screen * 2 - GRID_GAP) / 2;

// ── Static Featured Cleaning Items (0ms Local WebP Assets) ────────────────────
const FEATURED_CLEANING = [
  {
    id: 'clean-1',
    title: 'Full Home Deep Clean',
    subtitle: 'Bedrooms, Hall, Kitchen',
    price: '₹2,999',
    badge: 'Popular',
    image: require('@/assets/images/cleaning/full-home-cleaning.webp'),
    slug: 'cleaning-services',
    subCategorySlug: 'full-home-cleaning',
  },
  {
    id: 'clean-2',
    title: 'Sofa & Upholstery',
    subtitle: 'Fabric & Leather Care',
    price: '₹599',
    badge: 'Fast',
    image: require('@/assets/images/cleaning/sofa-cleaning.webp'),
    slug: 'cleaning-services',
    subCategorySlug: 'sofa-cleaning',
  },
  {
    id: 'clean-3',
    title: 'Kitchen Deep Clean',
    subtitle: 'Chimney, Tiles & Cabinets',
    price: '₹1,299',
    badge: 'Top Rated',
    image: require('@/assets/images/cleaning/kitchen-cleaning.webp'),
    slug: 'cleaning-services',
    subCategorySlug: 'kitchen-cleaning',
  },
  {
    id: 'clean-4',
    title: 'Bathroom Sanitization',
    subtitle: 'Stain & Limescale Removal',
    price: '₹449',
    badge: 'Bestseller',
    image: require('@/assets/images/cleaning/bathroom-cleaning.webp'),
    slug: 'cleaning-services',
    subCategorySlug: 'bathroom-cleaning',
  },
];

// ── Metadata & Badges for Appliance Categories (Flipkart / Amazon standard) ──
const APPLIANCE_META: Record<
  string,
  { tag: string; rating: string; reviews: string; price: string; desc: string }
> = {
  'ac-repair': { tag: 'Bestseller', rating: '4.9', reviews: '2.4k', price: '₹399', desc: 'Jet foam & gas refill' },
  'geyser-repair': { tag: 'Same Day', rating: '4.8', reviews: '850+', price: '₹199', desc: 'Water heater & geyser fix' },
  'washing-machine': { tag: 'Verified Pro', rating: '4.8', reviews: '1.9k', price: '₹249', desc: 'Drum, motor & drain fix' },
  'refrigerator': { tag: 'Fast Fix', rating: '4.9', reviews: '1.6k', price: '₹299', desc: 'Cooling & gas leak fix' },
  'microwave': { tag: 'Certified', rating: '4.7', reviews: '920+', price: '₹249', desc: 'Heating & panel repair' },
  'water-purifier': { tag: 'Genuine Parts', rating: '4.9', reviews: '3.1k', price: '₹299', desc: 'Filter change & tune-up' },
  'tv-repair': { tag: 'Top Rated', rating: '4.8', reviews: '1.4k', price: '₹299', desc: 'Screen, board & mount fix' },
  'electrician': { tag: '60-Min Arrival', rating: '4.9', reviews: '4.2k', price: '₹149', desc: 'Wiring, switch & MCB fix' },
  'plumbing': { tag: 'Express', rating: '4.8', reviews: '3.8k', price: '₹149', desc: 'Taps, leakage & pipe repairs' },
  'water-dispenser': { tag: 'Doorstep', rating: '4.7', reviews: '640+', price: '₹249', desc: 'Cooling & tap maintenance' },
  'air-cooler': { tag: 'Seasonal', rating: '4.8', reviews: '780+', price: '₹249', desc: 'Motor, pump & pad replace' },
};

// ── Static Featured Appliance Items (0ms Local WebP Assets Fallback) ─────────
const DEFAULT_APPLIANCES = [
  {
    id: '0e7a946e-bb86-46e4-a6c4-502bf4282da2',
    name: 'Geyser Repair',
    desc: 'Water heater & geyser fix',
    rating: '4.8',
    reviews: '850+',
    price: '₹199',
    image: require('@/assets/images/geyser-service.webp'),
    slug: 'geyser-repair',
    tag: 'Same Day',
  },
  {
    id: '0b134137-26ca-482c-b92d-89aab6bd347e',
    name: 'AC Service & Repair',
    desc: 'Jet foam & gas refill',
    rating: '4.9',
    reviews: '2.4k',
    price: '₹399',
    image: require('@/assets/images/ac-service.webp'),
    slug: 'ac-repair',
    tag: 'Bestseller',
  },
  {
    id: '4c64ac2a-df00-4c6f-9c8a-ae9ef2d3bc31',
    name: 'Washing Machine',
    desc: 'Drum, motor & drain fix',
    rating: '4.8',
    reviews: '1.9k',
    price: '₹249',
    image: require('@/assets/images/washing-machine-service.webp'),
    slug: 'washing-machine',
    tag: 'Verified Pro',
  },
  {
    id: 'cc52a098-4561-4a4f-afad-3466d451c297',
    name: 'Refrigerator Care',
    desc: 'Cooling & gas leak fix',
    rating: '4.9',
    reviews: '1.6k',
    price: '₹299',
    image: require('@/assets/images/fridge-service.webp'),
    slug: 'refrigerator',
    tag: 'Fast Fix',
  },
  {
    id: '8ca52fc8-2aad-4cbf-86bc-f00dd2f733e7',
    name: 'Microwave Repair',
    desc: 'Heating & panel repair',
    rating: '4.7',
    reviews: '920+',
    price: '₹249',
    image: require('@/assets/images/microwave-service.webp'),
    slug: 'microwave',
    tag: 'Certified',
  },
  {
    id: '64f803bb-3a21-4b80-a8c8-56d6ce3f3f4f',
    name: 'Water Purifier & RO',
    desc: 'Filter change & tune-up',
    rating: '4.9',
    reviews: '3.1k',
    price: '₹299',
    image: require('@/assets/images/water-purifier-service.webp'),
    slug: 'water-purifier',
    tag: 'Genuine Parts',
  },
  {
    id: '4fdfbf06-0db1-4576-a657-ff3dd034480e',
    name: 'TV Repair & Mount',
    desc: 'Screen, board & installation',
    rating: '4.8',
    reviews: '1.4k',
    price: '₹299',
    image: require('@/assets/images/tv-service.webp'),
    slug: 'tv-repair',
    tag: 'Top Rated',
  },
  {
    id: '63a00900-7956-4697-92b8-c49cd1f4942f',
    name: 'Electrician Services',
    desc: 'Wiring, switches & MCB fix',
    rating: '4.9',
    reviews: '4.2k',
    price: '₹149',
    image: require('@/assets/images/Electrician-Services.webp'),
    slug: 'electrician',
    tag: '60-Min Arrival',
  },
  {
    id: '2e3dcc9f-53e6-4d5f-ba07-61af4f00c242',
    name: 'Plumbing Services',
    desc: 'Taps, leakage & pipe repairs',
    rating: '4.8',
    reviews: '3.8k',
    price: '₹149',
    image: require('@/assets/images/Plumbing-Services.webp'),
    slug: 'plumbing',
    tag: 'Express',
  },
  {
    id: 'ab5d57aa-a46c-43f1-bbec-6de21bf45c4a',
    name: 'Water Dispenser',
    desc: 'Cooling & tap maintenance',
    rating: '4.7',
    reviews: '640+',
    price: '₹249',
    image: require('@/assets/images/Dispenser-Service.webp'),
    slug: 'water-dispenser',
    tag: 'Doorstep',
  },
  {
    id: '9608b9e7-3aca-4088-9e4b-ce2e3d755ec0',
    name: 'Air Cooler Repair',
    desc: 'Motor, pump & pad replacement',
    rating: '4.8',
    reviews: '780+',
    price: '₹249',
    image: require('@/assets/images/cooler-service.webp'),
    slug: 'air-cooler',
    tag: 'Seasonal Care',
  },
];

// ── Lightweight Trust Badges ──────────────────────────────────────────────────
const TRUST_POINTS = [
  { id: 't1', icon: '🛡️', title: '30-Day Warranty', desc: 'On all service jobs' },
  { id: 't2', icon: '⚡', title: '60-Min Arrival', desc: 'Express doorstep pros' },
  { id: 't3', icon: '💳', title: 'Upfront Pricing', desc: 'Zero hidden charges' },
];

export const HomeBottomShowcase = memo(function HomeBottomShowcase() {
  const router = useRouter();
  const isNavigatingRef = useRef(false);
  const { data: apiCategories = [] } = useCategoriesQuery();

  // All appliance categories (strictly excluding cleaning-services / CLEANING placement)
  const applianceCategories = useMemo(() => {
    if (apiCategories && apiCategories.length > 0) {
      return apiCategories
        .filter((cat) => cat.slug !== 'cleaning-services' && cat.placement !== 'CLEANING')
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .map((cat) => {
          const meta = APPLIANCE_META[cat.slug];
          return {
            id: cat.id,
            name: cat.name,
            desc: cat.description || meta?.desc || `${cat.name} repair & service`,
            slug: cat.slug,
            image: getCategoryAssetSource(cat.image, cat.slug, cat.name),
            tag: meta?.tag || 'Certified Pro',
            rating: meta?.rating || '4.8',
            reviews: meta?.reviews || '1k+',
            price: meta?.price || '₹199',
          };
        });
    }
    return DEFAULT_APPLIANCES;
  }, [apiCategories]);

  const navigateSafely = useCallback((pathname: string, params: Record<string, string>) => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    requestAnimationFrame(() => {
      router.push({ pathname: pathname as any, params });
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 500);
    });
  }, [router]);

  const handleCleaningBannerPress = useCallback(() => {
    navigateSafely('/subcategories', {
      slug: 'cleaning-services',
      categoryName: 'Cleaning Services',
    });
  }, [navigateSafely]);

  const handleCleaningCardPress = useCallback((item: typeof FEATURED_CLEANING[0]) => {
    navigateSafely('/service-detail', {
      slug: item.slug,
      subCategorySlug: item.subCategorySlug,
    });
  }, [navigateSafely]);

  const handleApplianceCardPress = useCallback(
    (item: { slug: string; id?: string }) => {
      navigateSafely('/service-detail', {
        slug: item.slug,
        ...(item.id ? { categoryId: item.id } : {}),
      });
    },
    [navigateSafely]
  );

  return (
    <View style={styles.container}>
      {/* ── 1. Hero Cleaning Service Banner ── */}
      <View style={styles.bannerWrapper}>
        <Pressable
          style={({ pressed }) => [styles.bannerCard, pressed && styles.cardPressed]}
          onPress={handleCleaningBannerPress}
          accessibilityLabel="Explore Cleaning Services Banner"
          accessibilityRole="button"
        >
          <Image
            source={require('@/assets/images/cleaning/hero-cleaning-exact.webp')}
            style={styles.bannerImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority="high"
            transition={0}
          />
        </Pressable>
      </View>

      {/* ── 2. Cleaning Spotlight Section ── */}
      <View style={styles.sectionHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.sectionTitle}>Cleaning Services</Text>
          <Text style={styles.sectionSubtitle}>Professional deep cleaning for every corner</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.seeAllBtn, pressed && styles.seeAllPressed]}
          onPress={handleCleaningBannerPress}
          hitSlop={8}
        >
          <Text style={styles.seeAllText}>See All →</Text>
        </Pressable>
      </View>

      {/* 2x2 Native Vertical Grid for Cleaning Cards */}
      <View style={styles.grid}>
        {FEATURED_CLEANING.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [styles.cleaningCard, pressed && styles.cardPressed]}
            onPress={() => handleCleaningCardPress(item)}
            accessibilityLabel={item.title}
          >
            <View style={styles.cardImageWrap}>
              <Image
                source={item.image}
                style={styles.cardImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                priority="high"
                transition={0}
              />
              <View style={styles.badgeWrap}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Starts from</Text>
                <Text style={styles.priceValue}>{item.price}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [styles.exploreBar, pressed && styles.exploreBarPressed]}
        onPress={handleCleaningBannerPress}
      >
        <Text style={styles.exploreBarText}>Explore All 18 Cleaning Services</Text>
        <Text style={styles.exploreBarArrow}>→</Text>
      </Pressable>

      <View style={styles.sectionDivider} />

      {/* ── 3. Appliance Care Section (Flipkart / Amazon modern layout) ── */}
      <View style={styles.sectionHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.sectionHeaderTagRow}>
            <Text style={styles.sectionTitle}>Appliance Care & Repair</Text>
            <View style={styles.verifiedHeaderBadge}>
              <Text style={styles.verifiedHeaderBadgeText}>✓ Certified Pros</Text>
            </View>
          </View>
          <Text style={styles.sectionSubtitle}>
            Verified technicians • Upfront pricing • 30-day warranty
          </Text>
        </View>
      </View>

      {/* 2-column Native Grid for Appliance Cards */}
      <View style={styles.applianceGrid}>
        {applianceCategories.map((app) => (
          <Pressable
            key={app.id || app.slug}
            style={({ pressed }) => [styles.applianceCard, pressed && styles.cardPressed]}
            onPress={() => handleApplianceCardPress(app)}
            accessibilityRole="button"
            accessibilityLabel={`${app.name} service`}
          >
            {/* Visual Image Podium */}
            <View style={styles.applianceImagePodium}>
              <Image
                source={app.image}
                style={styles.applianceImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                priority="high"
                transition={0}
              />
              <View style={styles.applianceTagBadge}>
                <Text style={styles.applianceTagText}>{app.tag}</Text>
              </View>
            </View>

            {/* Content Area */}
            <View style={styles.applianceContent}>
              <Text style={styles.applianceTitle} numberOfLines={2}>
                {app.name}
              </Text>
              <Text style={styles.applianceSubtitle} numberOfLines={1}>
                {app.desc}
              </Text>

              {/* Rating & Review row */}
              <View style={styles.applianceRatingRow}>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingStar}>★</Text>
                  <Text style={styles.ratingText}>{app.rating || '4.8'}</Text>
                </View>
                <Text style={styles.reviewText}>({app.reviews || '1k+'})</Text>
              </View>

              {/* Bottom Action / Price Row */}
              <View style={styles.applianceBottomRow}>
                <View>
                  <Text style={styles.appliancePriceLabel}>Starts from</Text>
                  <Text style={styles.appliancePriceValue}>{app.price || '₹199'}</Text>
                </View>
                <View style={styles.bookBtn}>
                  <Text style={styles.bookBtnText}>Book →</Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionDivider} />

      {/* ── 4. Lightweight Trust & Guarantee Banner ── */}
      <View style={styles.trustCard}>
        <View style={styles.trustTopRow}>
          <Text style={styles.trustTitle}>The Mubryx Promise</Text>
          <Text style={styles.trustSubtitle}>Sparkle Guarantee & Seamless Experience</Text>
        </View>
        <View style={styles.trustGrid}>
          {TRUST_POINTS.map((t) => (
            <View key={t.id} style={styles.trustItem}>
              <Text style={styles.trustIcon}>{t.icon}</Text>
              <Text style={styles.trustItemTitle}>{t.title}</Text>
              <Text style={styles.trustItemDesc}>{t.desc}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Brand.white,
    paddingTop: Spacing.md,
  },
  bannerWrapper: {
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.xl,
  },
  bannerCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    aspectRatio: 16 / 7,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
    fontWeight: '700',
  },
  sectionSubtitle: {
    ...Typography.small,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  seeAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  seeAllPressed: {
    opacity: 0.6,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screen,
    justifyContent: 'space-between',
  },
  cleaningCard: {
    width: CARD_W,
    backgroundColor: Brand.white,
    borderRadius: Radius.md,
    marginBottom: GRID_GAP,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  cardImageWrap: {
    width: '100%',
    height: CARD_W * 0.72,
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  badgeWrap: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Brand.white,
  },
  cardContent: {
    padding: Spacing.sm,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.textPrimary,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Brand.textMuted,
    marginTop: 2,
  },
  priceRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 10,
    color: Brand.textSecondary,
  },
  priceValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Brand.primary,
  },
  exploreBar: {
    marginHorizontal: Spacing.screen,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.md,
    backgroundColor: '#EEF6FF',
    borderWidth: 1,
    borderColor: '#D0E2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreBarPressed: {
    backgroundColor: '#E0EEFF',
  },
  exploreBarText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.primary,
    marginRight: 6,
  },
  exploreBarArrow: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.primary,
  },
  sectionDivider: {
    height: 8,
    backgroundColor: '#F8FAFC',
    marginVertical: Spacing.md,
  },
  sectionHeaderTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verifiedHeaderBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  verifiedHeaderBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  applianceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screen,
    justifyContent: 'space-between',
  },
  applianceCard: {
    width: CARD_W,
    backgroundColor: Brand.white,
    borderRadius: 16,
    marginBottom: GRID_GAP,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  applianceImagePodium: {
    width: '100%',
    height: CARD_W * 0.70,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  applianceImage: {
    width: '100%',
    height: '100%',
  },
  applianceTagBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  applianceTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.2,
  },
  applianceContent: {
    padding: 10,
  },
  applianceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.textPrimary,
    lineHeight: 16,
    height: 32,
  },
  applianceSubtitle: {
    fontSize: 11,
    color: Brand.textMuted,
    marginTop: 2,
    lineHeight: 14,
  },
  applianceRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    gap: 2,
  },
  ratingStar: {
    fontSize: 9,
    color: '#059669',
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  reviewText: {
    fontSize: 10,
    color: '#94A3B8',
  },
  applianceBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  appliancePriceLabel: {
    fontSize: 9,
    color: Brand.textMuted,
    fontWeight: '500',
  },
  appliancePriceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: Brand.primary,
  },
  bookBtn: {
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bookBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Brand.primary,
  },
  trustCard: {
    marginHorizontal: Spacing.screen,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
    padding: Spacing.base,
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trustTopRow: {
    marginBottom: Spacing.md,
  },
  trustTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.textPrimary,
  },
  trustSubtitle: {
    fontSize: 11,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  trustGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  trustIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  trustItemTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Brand.textPrimary,
    textAlign: 'center',
  },
  trustItemDesc: {
    fontSize: 9,
    color: Brand.textMuted,
    textAlign: 'center',
    marginTop: 1,
  },
});
