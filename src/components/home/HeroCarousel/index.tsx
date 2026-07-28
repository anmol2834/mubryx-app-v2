import React, { memo, useEffect, useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, Dimensions,
  FlatList, ViewToken,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
} from 'react-native-reanimated';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';
import { HERO_BANNERS } from '@/constants/homeData';

const { width: SCREEN_W } = Dimensions.get('window');
const BANNER_W = SCREEN_W - Spacing.screen * 2;
const BANNER_H = BANNER_W * 0.52;

const HeroBannerItem = memo(function HeroBannerItem({
  item,
}: {
  item: (typeof HERO_BANNERS)[number];
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.bannerCard, animStyle]}>
      <LinearGradient
        colors={item.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}>
        {/* Tag */}
        <View style={styles.tagBadge}>
          <Text style={styles.tagText}>{item.tag}</Text>
        </View>

        {/* Content */}
        <View style={styles.bannerContent}>
          <Text style={styles.badge}>{item.badge}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>

          <Pressable
            style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaPressed]}
            onPressIn={() => { scale.value = withSpring(0.97); }}
            onPressOut={() => { scale.value = withSpring(1); }}
            accessibilityLabel={item.cta}>
            <Text style={styles.ctaText}>{item.cta}</Text>
            <Text style={styles.ctaArrow}>→</Text>
          </Pressable>
        </View>

        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </LinearGradient>
    </Animated.View>
  );
});

export const HeroCarousel = memo(function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % HERO_BANNERS.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
  };

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) setActiveIndex(viewableItems[0].index);
    }
  ).current;

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatRef}
        data={HERO_BANNERS as unknown as typeof HERO_BANNERS[number][]}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <HeroBannerItem item={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={BANNER_W + Spacing.md}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        onScrollBeginDrag={() => { if (timerRef.current) clearInterval(timerRef.current); }}
        onScrollEndDrag={startTimer}
        getItemLayout={(_, index) => ({
          length: BANNER_W + Spacing.md,
          offset: (BANNER_W + Spacing.md) * index,
          index,
        })}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {HERO_BANNERS.map((_, i) => (
          <DotIndicator key={i} active={i === activeIndex} />
        ))}
      </View>
    </View>
  );
});

const DotIndicator = memo(function DotIndicator({ active }: { active: boolean }) {
  const width = useSharedValue(active ? 20 : 6);
  const opacity = useSharedValue(active ? 1 : 0.4);

  useEffect(() => {
    width.value = withTiming(active ? 20 : 6, { duration: 250 });
    opacity.value = withTiming(active ? 1 : 0.4, { duration: 250 });
  }, [active]);

  const style = useAnimatedStyle(() => ({
    width: width.value,
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.dot, style]} />;
});

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: Spacing.base,
    gap: Spacing.md,
    backgroundColor: Brand.white,
  },
  listContent: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
  },
  bannerCard: {
    width: BANNER_W,
    height: BANNER_H,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.lg,
  },
  gradient: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  tagBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  tagText: {
    ...Typography.caption,
    color: Brand.white,
    letterSpacing: 0.5,
  },
  bannerContent: {
    gap: 6,
  },
  badge: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.white,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  subtitle: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 4,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Brand.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    borderRadius: Radius.full,
    gap: 6,
    marginTop: 4,
    ...Shadow.sm,
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaText: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '700',
  },
  ctaArrow: {
    fontSize: 14,
    color: Brand.primary,
    fontWeight: '700',
  },
  circle1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -40,
    right: -40,
  },
  circle2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: 20,
    right: 60,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingBottom: Spacing.sm,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Brand.primary,
  },
});
