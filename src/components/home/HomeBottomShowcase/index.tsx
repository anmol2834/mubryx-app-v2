import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useRef } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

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

// ── Static Featured Appliance Items (0ms Local WebP Assets) ───────────────────
const FEATURED_APPLIANCES = [
  {
    id: 'app-1',
    name: 'AC Service & Repair',
    desc: 'Jet foam & gas refill',
    image: require('@/assets/images/ac-service.webp'),
    slug: 'ac-repair',
    tag: 'Guaranteed',
  },
  {
    id: 'app-2',
    name: 'Refrigerator Care',
    desc: 'Cooling & gas leak fix',
    image: require('@/assets/images/fridge-service.webp'),
    slug: 'refrigerator',
    tag: 'Quick Fix',
  },
  {
    id: 'app-3',
    name: 'Washing Machine',
    desc: 'Drum, motor & drain fix',
    image: require('@/assets/images/washing-machine-service.webp'),
    slug: 'washing-machine',
    tag: 'Doorstep',
  },
  {
    id: 'app-4',
    name: 'Water Purifier & RO',
    desc: 'Filter change & tune-up',
    image: require('@/assets/images/water-purifier-service.webp'),
    slug: 'water-purifier',
    tag: 'Genuine Parts',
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

  const handleApplianceCardPress = useCallback((item: typeof FEATURED_APPLIANCES[0]) => {
    navigateSafely('/service-detail', {
      slug: item.slug,
    });
  }, [navigateSafely]);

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
            resizeMode="cover"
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
              <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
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

      {/* ── 3. Appliance Care Section ── */}
      <View style={styles.sectionHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.sectionTitle}>Appliance Care & Repair</Text>
          <Text style={styles.sectionSubtitle}>Certified technicians for doorstep repair</Text>
        </View>
      </View>

      {/* 2x2 Native Vertical Grid for Appliance Cards */}
      <View style={styles.grid}>
        {FEATURED_APPLIANCES.map((app) => (
          <Pressable
            key={app.id}
            style={({ pressed }) => [styles.applianceCard, pressed && styles.cardPressed]}
            onPress={() => handleApplianceCardPress(app)}
            accessibilityLabel={app.name}
          >
            <View style={styles.applianceImageWrap}>
              <Image source={app.image} style={styles.applianceImage} resizeMode="contain" />
            </View>
            <View style={styles.applianceContent}>
              <View style={styles.applianceTagWrap}>
                <Text style={styles.applianceTagText}>{app.tag}</Text>
              </View>
              <Text style={styles.applianceTitle} numberOfLines={1}>
                {app.name}
              </Text>
              <Text style={styles.applianceSubtitle} numberOfLines={1}>
                {app.desc}
              </Text>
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
  applianceCard: {
    width: CARD_W,
    backgroundColor: Brand.white,
    borderRadius: Radius.md,
    marginBottom: GRID_GAP,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: Spacing.sm,
    alignItems: 'center',
  },
  applianceImageWrap: {
    width: '100%',
    height: CARD_W * 0.62,
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  applianceImage: {
    width: '100%',
    height: '100%',
  },
  applianceContent: {
    width: '100%',
    marginTop: 8,
  },
  applianceTagWrap: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginBottom: 4,
  },
  applianceTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#16A34A',
  },
  applianceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.textPrimary,
  },
  applianceSubtitle: {
    fontSize: 11,
    color: Brand.textMuted,
    marginTop: 2,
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
