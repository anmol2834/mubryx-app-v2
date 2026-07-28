import React, { memo, useCallback } from 'react';
import {
  View, Text, Pressable, StyleSheet, FlatList, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';
import { SPECIAL_OFFERS } from '@/constants/homeData';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = SCREEN_W * 0.75;

const OfferCard = memo(function OfferCard({
  item,
}: {
  item: (typeof SPECIAL_OFFERS)[number];
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.cardWrap, animStyle]}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
        android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
        accessibilityLabel={item.title}>
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}>
          {/* Discount badge */}
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{item.discount}</Text>
          </View>

          {/* Expires label */}
          <View style={styles.expiresRow}>
            <Text style={styles.clockIcon}>⏰</Text>
            <Text style={styles.expiresText}>{item.expires}</Text>
          </View>

          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.desc}>{item.desc}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.originalPrice}>{item.original}</Text>
            <Text style={styles.price}>{item.price}</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaPressed]}
            accessibilityLabel={`Book ${item.title}`}>
            <Text style={styles.ctaText}>Book Service</Text>
          </Pressable>

          {/* Decorative */}
          <View style={styles.circle1} />
          <View style={styles.circle2} />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
});

export const SpecialOffers = memo(function SpecialOffers() {
  const renderItem = useCallback(
    ({ item }: { item: (typeof SPECIAL_OFFERS)[number] }) => <OfferCard item={item} />,
    []
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View>
          <Text style={styles.sectionTitle}>Special Offers</Text>
          <Text style={styles.sectionSub}>Limited time deals for you</Text>
        </View>
      </View>
      <FlatList
        data={SPECIAL_OFFERS as unknown as typeof SPECIAL_OFFERS[number][]}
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
    backgroundColor: Brand.offWhite,
  },
  header: {
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
  },
  sectionSub: {
    ...Typography.small,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
    paddingBottom: Spacing.base,
  },
  cardWrap: {
    width: CARD_W,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.md,
  },
  card: {
    padding: Spacing.xl,
    gap: Spacing.sm,
    overflow: 'hidden',
    minHeight: 200,
    justifyContent: 'flex-end',
  },
  discountBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  discountText: {
    ...Typography.smallMedium,
    color: Brand.white,
    fontWeight: '800',
  },
  expiresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clockIcon: {
    fontSize: 11,
  },
  expiresText: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.8)',
  },
  title: {
    ...Typography.h3,
    color: Brand.white,
    fontWeight: '700',
  },
  desc: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.75)',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  originalPrice: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.6)',
    textDecorationLine: 'line-through',
  },
  price: {
    ...Typography.h3,
    color: Brand.white,
    fontWeight: '800',
  },
  ctaBtn: {
    alignSelf: 'flex-start',
    backgroundColor: Brand.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    borderRadius: Radius.full,
    marginTop: 4,
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaText: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '700',
  },
  circle1: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -30,
    right: -30,
  },
  circle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: 40,
    right: 60,
  },
});
