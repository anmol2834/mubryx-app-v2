import { CategoryIcon } from '@/components/common/CategoryIcon';
import { useCategoriesQuery } from '@/hooks/queries/useCategoriesQuery';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useMemo, useRef } from 'react';
import {
  Pressable,
  Text,
  View,
} from 'react-native';
import { QuickServicesSkeleton } from '../Skeletons/HomeServiceSkeleton';
import { FALLBACK_CATEGORIES } from '@/constants/fallbackCatalog';
import { styles } from './quickServices.scss';

// ── Soft, modern, lightweight pastel tints (Flipkart / Amazon standard) ───────
const CATEGORY_STYLE_MAP: Record<
  string,
  { icon: string; iconBg: string; iconColor: string; title: string; displayOrder: number; placement?: string }
> = {
  'ac-repair': {
    title: 'AC Repair',
    icon: 'ac-repair',
    iconBg: '#F0F7FF',
    iconColor: '#1D4ED8',
    displayOrder: 1,
    placement: 'QUICK_SERVICE',
  },
  'geyser-repair': {
    title: 'Geyser Repair',
    icon: 'geyser-repair',
    iconBg: '#FFF7ED',
    iconColor: '#EA580C',
    displayOrder: 0,
    placement: 'QUICK_SERVICE',
  },
  'plumbing': {
    title: 'Plumbing',
    icon: 'plumbing',
    iconBg: '#FAF5FF',
    iconColor: '#7C3AED',
    displayOrder: 8,
    placement: 'QUICK_SERVICE',
  },
  'cleaning-services': {
    title: 'Cleaning Services',
    icon: 'sparkles',
    iconBg: '#ECFDF5',
    iconColor: '#059669',
    displayOrder: 11,
    placement: 'CLEANING',
  },
  'washing-machine': {
    title: 'Washing Machine',
    icon: 'washing-machine',
    iconBg: '#F0FDF4',
    iconColor: '#16A34A',
    displayOrder: 2,
    placement: 'APPLIANCE',
  },
  'tv-repair': {
    title: 'TV Repair',
    icon: 'tv-repair',
    iconBg: '#FFF1F2',
    iconColor: '#E11D48',
    displayOrder: 6,
    placement: 'APPLIANCE',
  },
  'electrician': {
    title: 'Electrician',
    icon: 'electrician',
    iconBg: '#FEFCE8',
    iconColor: '#CA8A04',
    displayOrder: 7,
    placement: 'QUICK_SERVICE',
  },
  'water-purifier': {
    title: 'Water Purifier',
    icon: 'water-purifier',
    iconBg: '#F5F3FF',
    iconColor: '#4F46E5',
    displayOrder: 5,
    placement: 'APPLIANCE',
  },
  'microwave': {
    title: 'Microwave',
    icon: 'microwave',
    iconBg: '#FFF8F1',
    iconColor: '#E65100',
    displayOrder: 4,
    placement: 'APPLIANCE',
  },
  'air-cooler': {
    title: 'Air Cooler',
    icon: 'air-cooler',
    iconBg: '#F0F9FF',
    iconColor: '#0284C7',
    displayOrder: 10,
    placement: 'APPLIANCE',
  },
  'water-dispenser': {
    title: 'Water Dispenser',
    icon: 'water-dispenser',
    iconBg: '#F0FDFA',
    iconColor: '#0F766E',
    displayOrder: 9,
    placement: 'APPLIANCE',
  },
  'refrigerator': {
    title: 'Refrigerator',
    icon: 'refrigerator',
    iconBg: '#F0FDFA',
    iconColor: '#0D9488',
    displayOrder: 3,
    placement: 'APPLIANCE',
  },
};

const DEFAULT_CATEGORIES = FALLBACK_CATEGORIES.map((cat) => {
  const meta = CATEGORY_STYLE_MAP[cat.slug];
  return {
    id: cat.id,
    title: cat.name,
    slug: cat.slug,
    icon: cat.icon || meta?.icon || cat.slug,
    iconBg: meta?.iconBg || cat.iconBg || '#F0F7FF',
    iconColor: meta?.iconColor || cat.iconColor || '#0052CC',
    placement: cat.placement,
    displayOrder: cat.displayOrder ?? 0,
  };
});

interface ServiceCardProps {
  item: {
    id: string;
    title: string;
    slug: string;
    placement?: string;
    icon?: string;
    iconBg?: string;
    iconColor?: string;
  };
  onPress: (item: any) => void;
}

const ServiceCard = memo(function ServiceCard({ item, onPress }: ServiceCardProps) {
  const handlePress = useCallback(() => onPress(item), [item, onPress]);
  const isCleaning = item.slug === 'cleaning-services' || item.placement === 'CLEANING';
  const meta = CATEGORY_STYLE_MAP[item.slug];
  const bg = meta?.iconBg || item.iconBg || '#F0F7FF';
  const iconColor = meta?.iconColor || item.iconColor || '#0052CC';
  const iconKey = item.icon || meta?.icon || item.slug;

  return (
    <View style={styles.itemWrap}>
      <Pressable
        style={({ pressed }) => [styles.itemButton, pressed && styles.itemPressed]}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${item.title} category`}
      >
        <View style={[styles.iconBadge, { backgroundColor: bg }]}>
          <CategoryIcon
            icon={iconKey}
            slug={item.slug}
            size={26}
            color={iconColor}
            strokeWidth={1.8}
          />
          {isCleaning && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>TOP</Text>
            </View>
          )}
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

export const QuickServices = memo(function QuickServices() {
  const router = useRouter();
  const { data: apiCategories = [] } = useCategoriesQuery();
  const isNavigatingRef = useRef(false);

  const displayServices = useMemo(() => {
    if (!apiCategories || apiCategories.length === 0) {
      return DEFAULT_CATEGORIES;
    }
    return [...apiCategories]
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((cat) => {
        const meta = CATEGORY_STYLE_MAP[cat.slug];
        return {
          id: cat.id,
          title: cat.name,
          slug: cat.slug,
          placement: cat.placement,
          icon: cat.icon || meta?.icon || cat.slug,
          iconBg: meta?.iconBg || cat.iconBg || '#F0F7FF',
          iconColor: meta?.iconColor || cat.iconColor || '#0052CC',
        };
      });
  }, [apiCategories]);

  const handleCardPress = useCallback(
    (item: any) => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;

      requestAnimationFrame(() => {
        // Cleaning Services routes directly to the Cleaning Services subcategory page
        if (item.slug === 'cleaning-services' || item.placement === 'CLEANING') {
          router.push({
            pathname: '/subcategories' as any,
            params: {
              slug: 'cleaning-services',
              categoryName: item.title || 'Cleaning Services',
            },
          });
        } else {
          // All other services route to direct service detail page
          router.push({
            pathname: '/service-detail',
            params: {
              categoryId: item.id,
              slug: item.slug,
              categoryName: item.title,
            },
          });
        }
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 500);
      });
    },
    [router]
  );

  const handleSeeAll = useCallback(() => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    requestAnimationFrame(() => {
      router.push('/subcategories');
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 500);
    });
  }, [router]);

  if (displayServices.length === 0) {
    return <QuickServicesSkeleton />;
  }

  return (
    <View style={styles.wrapper}>
      {/* Section Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.sectionTitle}>Our Services</Text>
          <Text style={styles.sectionSubtitle}>
            Certified doorstep repair & maintenance
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.seeAllBtn, pressed && styles.seeAllPressed]}
          onPress={handleSeeAll}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="View all categories"
        >
          <Text style={styles.seeAllText}>See All →</Text>
        </Pressable>
      </View>

      {/* Modern 4-column Flipkart/Amazon category layout */}
      <View style={styles.grid}>
        {displayServices.map((item) => (
          <ServiceCard
            key={item.id}
            item={item}
            onPress={handleCardPress}
          />
        ))}
      </View>
    </View>
  );
});
