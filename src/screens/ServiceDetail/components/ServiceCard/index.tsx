import React, { memo, useCallback, useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Path, Polyline } from 'react-native-svg';
import { ServiceItem } from '@/constants/serviceDetail';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { $variables, styles } from '../../serviceDetail.styles';

function ChevronRight() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke={$variables.primary}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckMark() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20,6 9,17 4,12"
        stroke={$variables.green}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={10} height={10} viewBox="0 0 24 24" fill="#FFFFFF">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

interface ServiceCardProps {
  service?: ServiceItem;
  item?: ServiceItem;
  selected: boolean;
  onToggle: (id: string) => void;
  onViewReviews?: (service: ServiceItem) => void;
  index?: number;
}

export const ServiceCard = memo(
  function ServiceCard({
    service,
    item,
    selected,
    onToggle,
    onViewReviews,
  }: ServiceCardProps) {
    const actualService = (service || item)!;

    const handleToggle = useCallback(() => {
      onToggle(actualService.id);
    }, [onToggle, actualService.id]);

    const handleReviews = useCallback(() => {
      if (onViewReviews && actualService) {
        onViewReviews(actualService);
      }
    }, [onViewReviews, actualService]);

    const serviceImage = actualService?.image;
    const serviceCategorySlug =
      (actualService as any)?.categorySlug ||
      (actualService as any)?.slug ||
      (actualService as any)?.subCategorySlug;
    const serviceName = actualService?.name;

    const imageSource = useMemo(
      () => getCategoryAssetSource(serviceImage, serviceCategorySlug, serviceName),
      [serviceImage, serviceCategorySlug, serviceName]
    );

    const rawPrice = actualService?.price ?? 499;
    const priceNum =
      typeof rawPrice === 'number'
        ? rawPrice
        : parseFloat(String(rawPrice).replace(/[^\d.]/g, '')) || 499;
    const rawOrig = actualService?.originalPrice;
    const originalPriceNum = rawOrig
      ? typeof rawOrig === 'number'
        ? rawOrig
        : parseFloat(String(rawOrig).replace(/[^\d.]/g, '')) || priceNum
      : Math.round(priceNum * 1.35);

    const discountPercent =
      originalPriceNum > priceNum
        ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
        : null;

    const ratingVal = actualService?.rating || '4.8';
    const reviewCountVal = actualService?.reviewCount || '1.2k';

    return (
      <View
        style={[
          styles.cardContainer,
          selected && styles.cardSelected,
        ]}
      >
        {/* Top row: Appliance / Service Image + Details */}
        <View style={styles.cardTopRow}>
          <Pressable
            style={styles.cardImageWrapper}
            onPress={handleReviews}
            accessibilityRole="button"
            accessibilityLabel={`View ${actualService?.name} details`}
          >
            <ExpoImage
              source={imageSource}
              style={styles.cardImage}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={actualService.id}
              transition={100}
            />
            {discountPercent ? (
              <View style={styles.cardImageTag}>
                <Text style={styles.cardImageTagText}>{discountPercent}% OFF</Text>
              </View>
            ) : null}
          </Pressable>

          <View style={styles.cardInfoCol}>
            <Text
              style={styles.cardTitle}
              numberOfLines={2}
              onPress={handleReviews}
            >
              {actualService?.name}
            </Text>

            {/* Flipkart-style Rating Row */}
            <Pressable
              style={styles.cardRatingRow}
              onPress={handleReviews}
              hitSlop={4}
            >
              <View style={styles.cardRatingBadge}>
                <StarIcon />
                <Text style={styles.cardRatingText}>{ratingVal}</Text>
              </View>
              <Text style={styles.cardReviewCount}>({reviewCountVal})</Text>
            </Pressable>

            {/* Pricing Row (Amazon/Flipkart) */}
            <View style={styles.cardPriceRow}>
              <Text style={styles.cardPrice}>₹{priceNum}</Text>
              {originalPriceNum > priceNum ? (
                <Text style={styles.cardOriginalPrice}>₹{originalPriceNum}</Text>
              ) : null}
              {discountPercent ? (
                <View style={styles.cardDiscountBadge}>
                  <Text style={styles.cardDiscountText}>{discountPercent}% OFF</Text>
                </View>
              ) : null}
            </View>

            {/* 30-Day Warranty Pill */}
            <View style={styles.cardWarrantyRow}>
              <CheckMark />
              <Text style={styles.cardWarrantyText}>30-Day Warranty Included</Text>
            </View>
          </View>
        </View>

        {/* Bottom row: Reviews Link (Left) + Add / Added Button (Right) */}
        <View style={styles.cardBottomRow}>
          <Pressable
            style={styles.cardReviewsLink}
            onPress={handleReviews}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="View details and customer reviews"
          >
            <Text style={styles.cardReviewsLinkText}>View Details & Reviews</Text>
            <ChevronRight />
          </Pressable>

          {/* Amazon / Flipkart style Add button */}
          <Pressable
            style={[styles.addBtn, selected && styles.addBtnSelected]}
            onPress={handleToggle}
            accessibilityRole="button"
            accessibilityLabel={selected ? 'Remove service from cart' : 'Add service to cart'}
          >
            <Text style={[styles.addBtnText, selected && styles.addBtnTextSelected]}>
              {selected ? 'ADDED ✓' : 'ADD +'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  },
  (prevProps, nextProps) => {
    const prevId = prevProps.item?.id || prevProps.service?.id;
    const nextId = nextProps.item?.id || nextProps.service?.id;
    return (
      prevId === nextId &&
      prevProps.selected === nextProps.selected &&
      (prevProps.item?.price ?? prevProps.service?.price) ===
        (nextProps.item?.price ?? nextProps.service?.price) &&
      prevProps.onToggle === nextProps.onToggle &&
      prevProps.onViewReviews === nextProps.onViewReviews
    );
  }
);
