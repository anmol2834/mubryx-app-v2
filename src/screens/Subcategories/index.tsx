import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useSubCategoriesQuery } from '@/hooks/queries/useSubCategoriesQuery';
import { SubCategoryApiDto } from '@/types/category';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

const { width: SCREEN_W } = Dimensions.get('window');
const COLUMN_W = (SCREEN_W - Spacing.screen * 2 - Spacing.md) / 2;

type FilterTab = 'all' | 'home' | 'deep' | 'commercial' | 'specialized';

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'home', label: 'Home Cleaning' },
  { id: 'deep', label: 'Deep Cleaning' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'specialized', label: 'Specialized' },
];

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

  return (
    <View style={styles.cardWrap}>
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        onPress={handlePress}
        android_ripple={{ color: 'rgba(0, 82, 204, 0.08)', foreground: true }}
        accessibilityLabel={`Select ${item.name}`}
      >
        <View style={styles.imageWrap}>
          <Image
            source={imageSource}
            contentFit="cover"
            transition={150}
            style={styles.cardImage}
          />
          <View style={styles.badgeOverlay}>
            <CategoryIcon slug={item.slug} size={14} color={Brand.white} />
          </View>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description || 'Verified professionals & deep sanitization.'}
          </Text>
          <View style={styles.cardBottomRow}>
            <Text style={styles.exploreText}>View Services</Text>
            <Text style={styles.arrowText}>›</Text>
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

  const { data: subCategories = [], isLoading } = useSubCategoriesQuery(slug);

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
          s.includes('facade')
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
          s.includes('post-construction') ||
          s.includes('move') ||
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
            subCategorySlug: item.slug,
            subCategoryId: item.id,
          },
        });
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 500);
      });
    },
    [router, slug]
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
          <View style={styles.eyebrowWrap}>
            <Text style={styles.eyebrow}>OUR {categoryName.toUpperCase()}</Text>
          </View>
          <Text style={styles.title}>Choose What You Need</Text>
          <Text style={styles.subtitle}>Professional. Reliable. Hassle-Free.</Text>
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
            clearButtonMode="while-editing"
          />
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
                style={[styles.tabPill, isActive && styles.tabPillActive]}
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
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} />

      {/* ── Top App Bar ── */}
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
          onPress={() => router.back()}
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

      {isLoading && subCategories.length === 0 ? (
        <View style={styles.scroll}>
          {listHeader}
          <View style={styles.skeletonGrid}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <View key={i} style={styles.cardWrap}>
                <View style={styles.card}>
                  <View style={[styles.imageWrap, { backgroundColor: '#F1F5F9' }]} />
                  <View style={styles.cardContent}>
                    <View style={{ width: '80%', height: 16, backgroundColor: '#E2E8F0', borderRadius: 4, marginBottom: 8 }} />
                    <View style={{ width: '95%', height: 12, backgroundColor: '#F1F5F9', borderRadius: 3, marginBottom: 4 }} />
                    <View style={{ width: '60%', height: 12, backgroundColor: '#F1F5F9', borderRadius: 3 }} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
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
          ListFooterComponent={<View style={{ height: 60 }} />}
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.white,
  },
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Brand.borderLight,
    backgroundColor: Brand.white,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    opacity: 0.6,
  },
  topBarTitle: {
    ...Typography.h4,
    color: Brand.textPrimary,
  },
  topBarRightPlaceholder: {
    width: 38,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  headerSection: {
    marginBottom: Spacing.base,
  },
  eyebrowWrap: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: 8,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0052CC',
    letterSpacing: 0.8,
  },
  title: {
    ...Typography.hero,
    fontSize: 24,
    lineHeight: 30,
    color: '#0F172A',
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.small,
    color: '#64748B',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: Spacing.md,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Brand.textPrimary,
    paddingVertical: 0,
  },
  tabsTrack: {
    gap: 8,
    paddingBottom: Spacing.md,
  },
  tabPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Radius.full,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabPillActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabPillTextActive: {
    color: Brand.white,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  cardWrap: {
    width: COLUMN_W,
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
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  imageWrap: {
    width: '100%',
    height: 120,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    position: 'relative',
    marginBottom: 8,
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
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Brand.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  badgeOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: Radius.full,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 10.5,
    color: '#64748B',
    lineHeight: 14,
    marginBottom: 8,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  exploreText: {
    fontSize: 11,
    fontWeight: '600',
    color: Brand.primary,
  },
  arrowText: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.primary,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748B',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.sm,
  },
});
