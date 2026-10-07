import { memo, useCallback } from 'react';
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
        stroke={$variables.primaryDark}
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
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="#F59E0B">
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

export const ServiceCard = memo(function ServiceCard({
  service,
  item,
  selected,
  onToggle,
  onViewReviews,
}: ServiceCardProps) {
  const actualService = (service || item)!;

  const handleToggle = useCallback(() => {
    onToggle(actualService.id);
  }, [onToggle, actualService?.id]);

  const handleReviews = useCallback(() => {
    if (onViewReviews && actualService) {
      onViewReviews(actualService);
    }
  }, [onViewReviews, actualService]);

  const imageSource = getCategoryAssetSource(
    actualService?.image,
    (actualService as any)?.categorySlug || (actualService as any)?.slug,
    actualService?.name
  );

  const rawPrice = actualService?.price ?? 499;
  const priceNum = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice).replace(/[^\d.]/g, '')) || 499;
  const rawOrigPrice = actualService?.originalPrice;
  const originalPriceNum = rawOrigPrice
    ? typeof rawOrigPrice === 'number'
      ? rawOrigPrice
      : parseFloat(String(rawOrigPrice).replace(/[^\d.]/g, '')) || priceNum
    : Math.round(priceNum * 1.3);

  const discountPercent =
    originalPriceNum > priceNum
      ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
      : null;

  return (
    <View
      style={[
        styles.cardContainer,
        selected && styles.cardSelected,
      ]}>
      {/* Top row: Appliance Image + Details */}
      <View style={styles.cardTopRow}>
        <View style={styles.cardImageWrapper}>
          <ExpoImage
            source={imageSource}
            style={styles.cardImage}
            contentFit="cover"
            priority="high"
            cachePolicy="memory-disk"
            transition={0}
          />
        </View>

        <View style={styles.cardInfoCol}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {actualService?.name}
          </Text>

          {/* Pricing Row */}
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

          {/* Description snippet */}
          {actualService?.description ? (
            <Text style={styles.cardDescription} numberOfLines={2}>
              {actualService.description}
            </Text>
          ) : null}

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
          accessibilityLabel="View details and reviews">
          <StarIcon />
          <Text style={styles.cardReviewsLinkText}>
            {actualService?.rating || '4.8'} • View Details & Reviews
          </Text>
          <ChevronRight />
        </Pressable>

        {/* Amazon / Flipkart style Add button */}
        <Pressable
          style={[styles.addBtn, selected && styles.addBtnSelected]}
          onPress={handleToggle}
          accessibilityRole="button"
          accessibilityLabel={selected ? 'Remove service' : 'Add service'}>
          <Text style={[styles.addBtnText, selected && styles.addBtnTextSelected]}>
            {selected ? 'ADDED ✓' : 'ADD +'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});
