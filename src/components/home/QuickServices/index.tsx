import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { QUICK_SERVICES } from '@/constants/homeData';
import { SVGTYPE_TO_SERVICE_ID } from '@/constants/serviceDetail';
import { useCategories } from '@/hooks/useCategories';
import { useRouter } from 'expo-router';
import { memo, useCallback, useMemo } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = (SCREEN_W - Spacing.screen * 2 - Spacing.md * 2) / 3;

type SvgType = (typeof QUICK_SERVICES)[number]['svgType'];

function ServiceIcon({ type, color }: { type: SvgType; color: string }) {
  const props = {
    width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none',
    stroke: color, strokeWidth: 1.8,
    strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  };
  switch (type) {
    case 'ac':
      return <Svg {...props}><Rect x="3" y="7" width="18" height="10" rx="2" /><Path d="M7 7V5m10 2V5M7 17v2m10-2v2" /></Svg>;
    case 'washing':
      return <Svg {...props}><Rect x="2" y="3" width="20" height="18" rx="2" /><Circle cx="12" cy="13" r="4" /><Circle cx="7" cy="7" r="1" fill={color} stroke="none" /></Svg>;
    case 'fridge':
      return <Svg {...props}><Rect x="4" y="2" width="16" height="20" rx="2" /><Path d="M4 10h16" /><Path d="M9 6v2M9 14v4" /></Svg>;
    case 'microwave':
      return <Svg {...props}><Rect x="2" y="5" width="20" height="14" rx="2" /><Rect x="14" y="9" width="4" height="6" rx="1" /><Circle cx="8" cy="12" r="2" /></Svg>;
    case 'water':
      return <Svg {...props}><Path d="M12 2C6 9 4 13 4 16a8 8 0 0 0 16 0c0-3-2-7-8-14z" /></Svg>;
    case 'tv':
      return <Svg {...props}><Rect x="2" y="7" width="20" height="15" rx="2" /><Polyline points="17 2 12 7 7 2" /></Svg>;
    case 'zap':
      return <Svg {...props}><Polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></Svg>;
    case 'wrench':
      return <Svg {...props}><Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></Svg>;
    case 'dispenser':
      return <Svg {...props}><Rect x="6" y="2" width="12" height="20" rx="2" /><Path d="M6 10h12" /><Path d="M10 14v3M14 14v3" /></Svg>;
    case 'fan':
      return <Svg {...props}><Path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z" /><Path d="M12 12v.01" /></Svg>;
    default:
      return <Svg {...props}><Circle cx="12" cy="12" r="9" /><Path d="M12 8v4l3 3" /></Svg>;
  }
}

// router is passed as a prop so it's NOT created inside FlatList items
// This prevents the hook from re-initialising per render and avoids router
// being recreated on every FlatList re-render, which was contributing to lag.
const ServiceCard = memo(function ServiceCard({
  item,
  onPress,
}: {
  item: (typeof QUICK_SERVICES)[number];
  onPress: (svgType: string) => void;
}) {
  const handlePress = useCallback(() => onPress(item.svgType), [item.svgType, onPress]);

  return (
    <View style={styles.cardWrap}>
      <View style={styles.cardClip}>
        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          onPress={handlePress}
          android_ripple={null}
          accessibilityLabel={item.title}>
          <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
            <ServiceIcon type={item.svgType} color={item.iconColor} />
          </View>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        </Pressable>
      </View>
    </View>
  );
});

export const QuickServices = memo(function QuickServices() {
  const router = useRouter();
  const { categories: apiCategories } = useCategories();

  // Merge API categories with fallback quick service icons/styles if loaded from server
  const displayServices = useMemo(() => {
    if (!apiCategories || apiCategories.length === 0) {
      return QUICK_SERVICES as unknown as (typeof QUICK_SERVICES)[number][];
    }

    return apiCategories.map((cat, index) => {
      const fallback = QUICK_SERVICES[index % QUICK_SERVICES.length];
      return {
        id: cat.id,
        title: cat.name,
        svgType: (cat.icon as any) || fallback.svgType,
        iconBg: fallback.iconBg,
        iconColor: fallback.iconColor,
        slug: cat.slug,
      };
    });
  }, [apiCategories]);

  const handleCardPress = useCallback((svgType: string) => {
    const serviceId = SVGTYPE_TO_SERVICE_ID[svgType] ?? svgType;
    router.push({ pathname: '/service-detail', params: { serviceId } });
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: (typeof QUICK_SERVICES)[number] }) => (
      <ServiceCard item={item} onPress={handleCardPress} />
    ),
    [handleCardPress]
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Our Services</Text>
        <View style={styles.seeAllClip}>
          <Pressable
            style={({ pressed }) => [styles.seeAllBtn, pressed && styles.seeAllPressed]}
            android_ripple={null}
            accessibilityLabel="View all services">
            <Text style={styles.seeAll}>See All →</Text>
          </Pressable>
        </View>
      </View>
      <FlatList
        key="services-3col"
        data={displayServices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={3}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        removeClippedSubviews={false}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    backgroundColor: Brand.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
  },
  seeAllClip: {
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  seeAllBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  seeAllPressed: {
    opacity: 0.5,
  },
  seeAll: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '600',
  },
  grid: {
    paddingBottom: Spacing.md,
  },
  row: {
    gap: Spacing.md,
  },
  cardWrap: {
    width: CARD_W,
    borderRadius: Radius.lg,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  cardClip: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: Brand.white,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardPressed: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.caption,
    color: Brand.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 15,
  },
});
