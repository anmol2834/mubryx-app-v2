import { useSubCategoriesQuery } from '@/hooks/queries/useSubCategoriesQuery';
import { SubCategoryApiDto } from '@/types/category';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { styles } from './subcategories.styles';

type FilterTab = 'all' | 'home' | 'deep' | 'commercial' | 'specialized';

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'home', label: 'Home Cleaning' },
  { id: 'deep', label: 'Deep Cleaning' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'specialized', label: 'Specialized' },
];

// ── Metadata & Badges for Cleaning Services (Flipkart / Amazon standard) ──────
const CLEANING_META: Record<
  string,
  { price: string; rating: string; reviews: string; tag: string }
> = {
  'full-home-cleaning': { price: '₹2,999', rating: '4.9', reviews: '2.1k', tag: 'Bestseller' },
  'sofa-cleaning': { price: '₹599', rating: '4.8', reviews: '1.8k', tag: 'Popular' },
  'bathroom-cleaning': { price: '₹449', rating: '4.9', reviews: '3.4k', tag: 'Top Rated' },
  'kitchen-cleaning': { price: '₹1,299', rating: '4.8', reviews: '1.2k', tag: 'Deep Clean' },
  'bedroom-cleaning': { price: '₹799', rating: '4.7', reviews: '890', tag: 'Fast Pro' },
  'living-room-cleaning': { price: '₹899', rating: '4.8', reviews: '760', tag: 'Sanitized' },
  'window-glass-cleaning': { price: '₹399', rating: '4.7', reviews: '540', tag: 'Streak-Free' },
  'curtain-cleaning': { price: '₹499', rating: '4.8', reviews: '420', tag: 'Fabric Care' },
  'furniture-cleaning': { price: '₹699', rating: '4.8', reviews: '610', tag: 'Polishing' },
  'floor-tile-cleaning': { price: '₹999', rating: '4.9', reviews: '1.5k', tag: 'Machine Scrub' },
  'balcony-outdoor-cleaning': { price: '₹499', rating: '4.7', reviews: '380', tag: 'Jet Wash' },
  'water-tank-cleaning': { price: '₹799', rating: '4.9', reviews: '950', tag: 'Anti-Bacterial' },
  'commercial-cleaning': { price: '₹1,999', rating: '4.9', reviews: '720', tag: 'GST Invoice' },
  'office-cleaning': { price: '₹1,499', rating: '4.8', reviews: '640', tag: 'Corporate' },
  'retail-showroom-cleaning': { price: '₹1,799', rating: '4.8', reviews: '310', tag: 'Showcase' },
  'restaurant-cafe-cleaning': { price: '₹2,499', rating: '4.9', reviews: '480', tag: 'Hygiene Grade' },
  'industrial-warehouse-cleaning': { price: '₹3,999', rating: '4.8', reviews: '220', tag: 'Heavy Duty' },
  'event-venue-cleaning': { price: '₹2,999', rating: '4.7', reviews: '190', tag: 'Express' },
};

// ── Instant Fallback for Instant Offline / 0ms Load ────────────────────────────
const DEFAULT_CLEANING_SUBCATEGORIES: SubCategoryApiDto[] = [
  {
    id: 'sub-1',
    categoryId: 'cleaning-services',
    name: 'Full Home Deep Clean',
    slug: 'full-home-cleaning',
    description: 'Whole-home, apartment and bungalow deep cleaning',
    image: 'full-home-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-2',
    categoryId: 'cleaning-services',
    name: 'Sofa & Upholstery Cleaning',
    slug: 'sofa-cleaning',
    description: 'Fabric, leather, sofa sets and upholstery shampooing',
    image: 'sofa-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-3',
    categoryId: 'cleaning-services',
    name: 'Bathroom Deep Cleaning',
    slug: 'bathroom-cleaning',
    description: 'Bathroom and toilet deep stain sanitization',
    image: 'bathroom-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-4',
    categoryId: 'cleaning-services',
    name: 'Kitchen Deep Cleaning',
    slug: 'kitchen-cleaning',
    description: 'Kitchen deep cleaning, grease and cabinet/exterior cleaning',
    image: 'kitchen-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-5',
    categoryId: 'cleaning-services',
    name: 'Bedroom Deep Cleaning',
    slug: 'bedroom-cleaning',
    description: 'Complete bedroom dust, sanitization & wardrobe cleaning',
    image: 'bedroom-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-6',
    categoryId: 'cleaning-services',
    name: 'Living Room Cleaning',
    slug: 'living-room-cleaning',
    description: 'Living room, hall, furniture & floor deep vacuuming',
    image: 'living-room-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-7',
    categoryId: 'cleaning-services',
    name: 'Floor & Tile Deep Cleaning',
    slug: 'floor-tile-cleaning',
    description: 'Single disc machine scrub, grout cleaning & polishing',
    image: 'floor-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-8',
    categoryId: 'cleaning-services',
    name: 'Water Tank Cleaning',
    slug: 'water-tank-cleaning',
    description: 'Underground & overhead water tank mechanized cleaning',
    image: 'watertank-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-9',
    categoryId: 'cleaning-services',
    name: 'Balcony & Outdoor Cleaning',
    slug: 'balcony-outdoor-cleaning',
    description: 'Balcony, terrace, railing & outdoor floor pressure wash',
    image: 'balcony-outdoor-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-10',
    categoryId: 'cleaning-services',
    name: 'Window & Glass Cleaning',
    slug: 'window-glass-cleaning',
    description: 'Streak-free window, mesh & glass pane cleaning',
    image: 'window-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-11',
    categoryId: 'cleaning-services',
    name: 'Curtain & Blind Cleaning',
    slug: 'curtain-cleaning',
    description: 'Steam vacuuming & dust mite removal for curtains & blinds',
    image: 'curtain-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-12',
    categoryId: 'cleaning-services',
    name: 'Furniture Cleaning & Polish',
    slug: 'furniture-cleaning',
    description: 'Dining chairs, wooden polish & mattress steam cleaning',
    image: 'furniture-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-13',
    categoryId: 'cleaning-services',
    name: 'Commercial & Office Cleaning',
    slug: 'commercial-cleaning',
    description: 'Full office sanitization, workstations & meeting rooms',
    image: 'commercial-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-14',
    categoryId: 'cleaning-services',
    name: 'Office Deep Cleaning',
    slug: 'office-cleaning',
    description: 'Workstations, carpet shampooing & pantry disinfection',
    image: 'office-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-15',
    categoryId: 'cleaning-services',
    name: 'Restaurant & Cafe Cleaning',
    slug: 'restaurant-cafe-cleaning',
    description: 'Commercial kitchen degreasing & dining area hygiene',
    image: 'restaurant-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-16',
    categoryId: 'cleaning-services',
    name: 'Retail & Showroom Cleaning',
    slug: 'retail-showroom-cleaning',
    description: 'Display glass, showroom floor & customer area shine',
    image: 'showroom-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-17',
    categoryId: 'cleaning-services',
    name: 'Warehouse & Industrial',
    slug: 'industrial-warehouse-cleaning',
    description: 'Heavy duty floor scrub & warehouse dust removal',
    image: 'warehouse-cleaning.webp',
    isActive: true,
  },
  {
    id: 'sub-18',
    categoryId: 'cleaning-services',
    name: 'Event & Post-Party Cleaning',
    slug: 'event-venue-cleaning',
    description: 'Fast cleanup before & after weddings, parties & events',
    image: 'event-cleaning.webp',
    isActive: true,
  },
];

// ── Native Shimmer Skeleton Card (Matches Loaded Cards 1:1) ───────────────────
const SkeletonCard = memo(function SkeletonCard() {
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulseAnim]);

  return (
    <View style={styles.skeletonCard}>
      <Animated.View style={[styles.skeletonImage, { opacity: pulseAnim }]} />
      <View style={styles.skeletonBody}>
        <Animated.View style={[styles.skeletonLine, { width: '80%', opacity: pulseAnim }]} />
        <Animated.View style={[styles.skeletonLineSub, { width: '95%', opacity: pulseAnim }]} />
        <Animated.View style={[styles.skeletonLineSub, { width: '65%', opacity: pulseAnim }]} />
        <View style={styles.skeletonFooter}>
          <Animated.View style={[styles.skeletonLine, { width: 50, height: 14, opacity: pulseAnim }]} />
          <Animated.View style={[styles.skeletonLine, { width: 48, height: 22, borderRadius: 6, opacity: pulseAnim }]} />
        </View>
      </View>
    </View>
  );
});

// ── Modern Flipkart/Amazon Style Subcategory Card ─────────────────────────────
const SubCategoryGridCard = memo(function SubCategoryGridCard({
  item,
  onPress,
}: {
  item: SubCategoryApiDto;
  onPress: (item: SubCategoryApiDto) => void;
}) {
  const handlePress = useCallback(() => onPress(item), [item, onPress]);

  const imageSource = useMemo(
    () => getCategoryAssetSource(item.image, item.slug, item.name),
    [item.image, item.slug, item.name]
  );

  const meta = useMemo(() => {
    if (CLEANING_META[item.slug]) {
      return CLEANING_META[item.slug];
    }
    const priceStr = item.metadata?.price ? `₹${item.metadata.price}` : (item.pricingSource ? `₹${item.pricingSource}` : '₹499');
    const ratingStr = item.metadata?.rating ? String(item.metadata.rating) : '4.8';
    const reviewsStr = item.metadata?.reviewCount ? `${item.metadata.reviewCount}` : '1.2k';
    const tagStr = item.metadata?.tag || (item.displayOrder === 0 ? 'Bestseller' : 'Verified');

    return {
      price: priceStr,
      rating: ratingStr,
      reviews: reviewsStr,
      tag: tagStr,
    };
  }, [item]);

  return (
    <View style={styles.cardWrap}>
      <Pressable
        style={({ pressed }) => [pressed && styles.cardPressed]}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`Select ${item.name}`}
      >
        {/* Visual Image Podium */}
        <View style={styles.cardImageWrap}>
          <Image
            source={imageSource}
            style={styles.cardImage}
            resizeMode="cover"
          />
          <View style={styles.floatingTag}>
            <Text style={styles.floatingTagText}>{meta.tag}</Text>
          </View>
        </View>

        {/* Content Area */}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description || 'Verified doorstep cleaning & sanitization.'}
          </Text>

          {/* Rating Row */}
          <View style={styles.ratingRow}>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingStar}>★</Text>
              <Text style={styles.ratingText}>{meta.rating}</Text>
            </View>
            <Text style={styles.reviewText}>({meta.reviews})</Text>
          </View>

          {/* Bottom Action / Price Row */}
          <View style={styles.cardBottomRow}>
            <View>
              <Text style={styles.priceLabel}>Starts from</Text>
              <Text style={styles.priceValue}>{meta.price}</Text>
            </View>
            <View style={styles.actionBtn}>
              <Text style={styles.actionBtnText}>Book →</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
});

export function SubcategoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ slug?: string; categoryName?: string }>();
  const isNavigatingRef = useRef(false);

  const slug = params.slug || 'cleaning-services';
  const categoryName =
    params.categoryName ||
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: apiSubCategories = [], isLoading: isQueryLoading } = useSubCategoriesQuery(slug);

  const subCategories = useMemo(() => {
    if (apiSubCategories && apiSubCategories.length > 0) {
      return apiSubCategories;
    }
    // Only fallback to cleaning presets if the category itself is cleaning-services
    if (slug === 'cleaning-services') {
      return DEFAULT_CLEANING_SUBCATEGORIES;
    }
    return [] as SubCategoryApiDto[];
  }, [apiSubCategories, slug]);

  const isLoading = isQueryLoading && subCategories.length === 0;

  const filteredItems = useMemo(() => {
    let list = subCategories;

    // Filter by Tab
    if (activeTab === 'home') {
      list = list.filter((item) => {
        const s = item.slug.toLowerCase();
        return (
          s.includes('home') ||
          s.includes('sofa') ||
          s.includes('kitchen') ||
          s.includes('bathroom') ||
          s.includes('carpet') ||
          s.includes('bedroom') ||
          s.includes('living')
        );
      });
    } else if (activeTab === 'deep') {
      list = list.filter((item) => {
        const s = item.slug.toLowerCase();
        return (
          s.includes('deep') ||
          s.includes('water') ||
          s.includes('tank') ||
          s.includes('floor') ||
          s.includes('disinfection') ||
          s.includes('tile')
        );
      });
    } else if (activeTab === 'commercial') {
      list = list.filter((item) => {
        const s = item.slug.toLowerCase();
        return (
          s.includes('commercial') ||
          s.includes('office') ||
          s.includes('industrial') ||
          s.includes('retail') ||
          s.includes('restaurant') ||
          s.includes('warehouse')
        );
      });
    } else if (activeTab === 'specialized') {
      list = list.filter((item) => {
        const s = item.slug.toLowerCase();
        return (
          s.includes('window') ||
          s.includes('balcony') ||
          s.includes('curtain') ||
          s.includes('furniture') ||
          s.includes('event')
        );
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q))
      );
    }

    return list;
  }, [subCategories, activeTab, searchQuery]);

  const handleCardPress = useCallback(
    (item: SubCategoryApiDto) => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;

      requestAnimationFrame(() => {
        router.push({
          pathname: '/service-detail' as any,
          params: {
            slug,
            categoryId: item.categoryId || slug,
            categoryName,
            subCategorySlug: item.slug,
            subCategoryId: item.id,
            subCategoryName: item.name,
            subCategoryImage: item.image || '',
            subCategoryDesc: item.description || '',
          },
        });
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 500);
      });
    },
    [router, slug, categoryName]
  );

  const renderItem = useCallback(
    ({ item }: { item: SubCategoryApiDto }) => (
      <SubCategoryGridCard item={item} onPress={handleCardPress} />
    ),
    [handleCardPress]
  );

  const listHeader = useMemo(
    () => (
      <View>
        {/* ── Header Hero Section ── */}
        <View style={styles.headerSection}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowBadge}>
              <Text style={styles.eyebrowText}>MUBRYX CLEAN</Text>
            </View>
          </View>
          <Text style={styles.title}>Choose What You Need</Text>
          <Text style={styles.subtitle}>Professional • Reliable • 30-Day Guarantee</Text>
        </View>

        {/* ── Search Bar ── */}
        <View style={styles.searchWrap}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="11" cy="11" r="8" />
            <Line x1="21" y1="21" x2="16.65" y2="16.65" />
          </Svg>
          <TextInput
            style={styles.searchInput}
            placeholder={`Search in ${categoryName}...`}
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} style={styles.clearBtn} hitSlop={8}>
              <Text style={styles.clearBtnText}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* ── Filter Tabs Row ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsTrack}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                style={({ pressed }) => [
                  styles.tabPill,
                  isActive && styles.tabPillActive,
                  pressed && styles.tabPillPressed,
                ]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text style={[styles.tabPillText, isActive && styles.tabPillTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    ),
    [categoryName, searchQuery, activeTab]
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── Top App Bar ── */}
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <Line x1="19" y1="12" x2="5" y2="12" />
            <Polyline points="12 19 5 12 12 5" />
          </Svg>
        </Pressable>
        <Text style={styles.topBarTitle} numberOfLines={1}>
          {categoryName}
        </Text>
        <View style={styles.topBarRightPlaceholder} />
      </View>

      {isLoading ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {listHeader}
          <View style={styles.skeletonGrid}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          style={styles.scroll}
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyTitle}>No services found</Text>
              <Text style={styles.emptySubtitle}>Try changing your search or filter</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 40 }} />}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== 'web'}
          contentContainerStyle={styles.scrollContent}
        />
      )}
    </View>
  );
}
