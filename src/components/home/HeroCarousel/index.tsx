import { HERO_BANNERS } from '@/constants/homeData';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { $variables, styles } from './heroCarousel.scss';

const ITEM_SNAP = $variables.bannerWidth + $variables.bannerGap;
const TOTAL_BANNERS = HERO_BANNERS.length;

// Mapping banners to target routes
const BANNER_ROUTES: Record<string, { slug: string; subCategorySlug?: string }> = {
  '1': { slug: 'ac-repair' },
  '2': { slug: 'electrician' },
  '3': { slug: 'geyser-repair' },
  '4': { slug: 'plumbing' },
  '5': { slug: 'refrigerator' },
  '6': { slug: 'tv-repair' },
  '7': { slug: 'washing-machine' },
};

interface BannerItemProps {
  item: (typeof HERO_BANNERS)[number];
  onPress: (id: string) => void;
}

const BannerItem = memo(function BannerItem({ item, onPress }: BannerItemProps) {
  return (
    <View style={styles.bannerWrap}>
      <Pressable
        style={({ pressed }) => [styles.bannerCard, pressed && styles.cardPressed]}
        onPress={() => onPress(item.id)}
        accessibilityRole="button"
        accessibilityLabel={`Promotional banner ${item.id}`}
      >
        <Image
          source={item.image}
          style={styles.bannerImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          priority="high"
          transition={0}
        />
      </Pressable>
    </View>
  );
});

export const HeroCarousel = memo(function HeroCarousel() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isNavigatingRef = useRef(false);

  const handleBannerPress = useCallback((id: string) => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    const route = BANNER_ROUTES[id];
    requestAnimationFrame(() => {
      if (route) {
        router.push({
          pathname: '/service-detail',
          params: { slug: route.slug },
        });
      } else {
        router.push('/subcategories');
      }
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 500);
    });
  }, [router]);

  // Autoplay control
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % TOTAL_BANNERS;
        flatListRef.current?.scrollToOffset({
          offset: next * ITEM_SNAP,
          animated: true,
        });
        return next;
      });
    }, 4000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Autoplay only while Home is on screen and the app is in the foreground.
  // A timer that keeps scrolling a hidden or backgrounded list wastes work
  // and makes VirtualizedList report "large list that is slow to update"
  // (scroll events spaced > 500 ms apart while no frames are drawn).
  const focusedRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      focusedRef.current = true;
      if (AppState.currentState === 'active') startTimer();
      return () => {
        focusedRef.current = false;
        stopTimer();
      };
    }, [startTimer, stopTimer])
  );
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && focusedRef.current) startTimer();
      else stopTimer();
    });
    return () => sub.remove();
  }, [startTimer, stopTimer]);

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / ITEM_SNAP);
      if (index >= 0 && index < TOTAL_BANNERS) {
        setActiveIndex(index);
      }
    },
    []
  );

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatListRef}
        data={HERO_BANNERS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BannerItem item={item} onPress={handleBannerPress} />
        )}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={ITEM_SNAP}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum={true}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollBeginDrag={stopTimer}
        onScrollEndDrag={() => {
          if (focusedRef.current && AppState.currentState === 'active') startTimer();
        }}
        initialNumToRender={TOTAL_BANNERS}
        maxToRenderPerBatch={TOTAL_BANNERS}
        windowSize={TOTAL_BANNERS}
        updateCellsBatchingPeriod={0}
        removeClippedSubviews={false}
        getItemLayout={(_, index) => ({
          length: ITEM_SNAP,
          offset: ITEM_SNAP * index,
          index,
        })}
      />

      {/* Modern pill indicator */}
      <View style={styles.dotsContainer}>
        {HERO_BANNERS.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <View
              key={item.id}
              style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive]}
            />
          );
        })}
      </View>
    </View>
  );
});
