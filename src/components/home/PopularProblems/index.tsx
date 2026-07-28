import React, { memo, useCallback } from 'react';
import {
  View, Text, Pressable, StyleSheet, FlatList, Dimensions,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';
import { POPULAR_PROBLEMS } from '@/constants/homeData';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = SCREEN_W * 0.72;

const ProblemCard = memo(function ProblemCard({
  item,
}: {
  item: (typeof POPULAR_PROBLEMS)[number];
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.cardWrap, animStyle]}>
      <Pressable
        style={styles.card}
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
        android_ripple={{ color: Brand.primarySoft }}
        accessibilityLabel={item.title}>
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>{item.icon}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: item.tagBg }]}>
            <Text style={[styles.tagText, { color: item.tagColor }]}>{item.tag}</Text>
          </View>
        </View>

        {/* Content */}
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.desc}</Text>

        {/* Bottom row */}
        <View style={styles.bottomRow}>
          <View style={styles.ratingPriceCol}>
            <View style={styles.ratingRow}>
              <Text style={styles.star}>⭐</Text>
              <Text style={styles.rating}>{item.rating}</Text>
            </View>
            <Text style={styles.price}>{item.price}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.bookBtn, pressed && styles.bookBtnPressed]}
            accessibilityLabel={`Book ${item.title}`}>
            <Text style={styles.bookText}>Book Now</Text>
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
});

export const PopularProblems = memo(function PopularProblems() {
  const renderItem = useCallback(
    ({ item }: { item: (typeof POPULAR_PROBLEMS)[number] }) => <ProblemCard item={item} />,
    []
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Popular Problems</Text>
        <Pressable accessibilityLabel="View all problems">
          <Text style={styles.seeAll}>See All →</Text>
        </Pressable>
      </View>
      <FlatList
        data={POPULAR_PROBLEMS as unknown as typeof POPULAR_PROBLEMS[number][]}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={CARD_W + Spacing.md}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: CARD_W + Spacing.md,
          offset: (CARD_W + Spacing.md) * index,
          index,
        })}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: Spacing.xl,
    backgroundColor: Brand.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
  },
  seeAll: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  cardWrap: {
    width: CARD_W,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  tagText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  title: {
    ...Typography.h4,
    color: Brand.textPrimary,
  },
  desc: {
    ...Typography.small,
    color: Brand.textSecondary,
    lineHeight: 18,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingPriceCol: {
    gap: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  star: {
    fontSize: 11,
  },
  rating: {
    ...Typography.caption,
    color: Brand.textPrimary,
    fontWeight: '600',
  },
  price: {
    ...Typography.h4,
    color: Brand.primary,
    fontWeight: '700',
  },
  bookBtn: {
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    borderRadius: Radius.full,
    ...Shadow.sm,
  },
  bookBtnPressed: {
    opacity: 0.85,
  },
  bookText: {
    ...Typography.smallMedium,
    color: Brand.white,
    fontWeight: '700',
  },
});
