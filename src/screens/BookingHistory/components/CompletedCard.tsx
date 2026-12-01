import { memo, useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useCompulsoryReviewStore } from '@/store/compulsoryReviewStore';
import { openInvoiceLink } from '@/utils/invoiceLink';
import Svg, { Path, Polyline } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';
import type { CompletedBooking } from '../mockData';

function CheckCircleIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <Polyline points="22 4 12 14.01 9 11.01" />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function UserIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
    </Svg>
  );
}

function ReorderIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <Polyline points="3 3 3 8 8 8" />
    </Svg>
  );
}

interface Props {
  item: CompletedBooking;
  onPress?: () => void;
  onViewDetails?: (item: CompletedBooking) => void;
}

export const CompletedCard = memo(function CompletedCard({ item, onPress, onViewDetails }: Props) {
  const router = useRouter();
  const { addItem } = useCartMutations();
  const [isRebooking, setIsRebooking] = useState(false);

  const handleCardPress = useCallback(() => {
    if (onViewDetails) {
      onViewDetails(item);
    } else if (onPress) {
      onPress();
    }
  }, [item, onViewDetails, onPress]);

  const handleRebook = useCallback(async () => {
    if (isRebooking) return;
    setIsRebooking(true);
    try {
      if (item.items && item.items.length > 0) {
        for (const sItem of item.items) {
          const targetId = sItem.serviceId || sItem.id || item.serviceId || item.id;
          await addItem.mutateAsync({
            serviceId: targetId,
            quantity: sItem.quantity || 1,
            serviceData: {
              id: targetId,
              title: sItem.title || item.service,
              description: sItem.description || item.service,
              price: sItem.unitPrice || item.amountRaw,
              discountPrice: sItem.unitPrice || item.amountRaw,
              categoryId: sItem.category || item.category,
            },
          });
        }
      } else {
        const targetId = item.serviceId || item.id;
        await addItem.mutateAsync({
          serviceId: targetId,
          quantity: 1,
          serviceData: {
            id: targetId,
            title: item.service,
            description: item.service,
            price: item.amountRaw,
            discountPrice: item.amountRaw,
            categoryId: item.category,
          },
        });
      }
    } catch (err) {
      console.warn('[CompletedCard] Error populating cart for rebooking:', err);
    } finally {
      setIsRebooking(false);
      router.push('/checkout');
    }
  }, [item, addItem, router, isRebooking]);

  const isCancelled =
    item.status === 'Cancelled' ||
    item.statusRaw === 'CANCELLED' ||
    item.statusRaw === 'FAILED';

  const handleInvoice = useCallback(() => {
    void openInvoiceLink(item.id, item.invoiceUrl, 'Tax Invoice');
  }, [item.id, item.invoiceUrl]);

  const handleRate = useCallback(() => {
    if (isCancelled || item.isReviewed) return;
    void useCompulsoryReviewStore.getState().setPendingReview(
      {
        bookingId: item.id,
        bookingNumber: item.bookingId,
        serviceTitle: item.service,
        technicianName: item.technician,
      },
      true,
      true,
    );
  }, [isCancelled, item.bookingId, item.id, item.isReviewed, item.service, item.technician]);

  return (
    <Pressable
      style={({ pressed }) => [styles.orderCard, pressed && { opacity: 0.96 }]}
      onPress={handleCardPress}
      accessibilityRole="button"
      accessibilityLabel={`Booking ${item.bookingId}, ${item.service}`}>
      {/* Header Row: Status badge + Booking ID */}
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: isCancelled ? $variables.statusCancelledBg : $variables.statusCompletedBg },
          ]}>
          {!isCancelled && <CheckCircleIcon />}
          <Text
            style={[
              styles.statusBadgeText,
              { color: isCancelled ? $variables.statusCancelledText : $variables.statusCompletedText },
            ]}>
            {isCancelled ? `Cancelled on ${item.date}` : `Completed on ${item.date}`}
          </Text>
        </View>
        <Text style={styles.bookingNumberText}>{item.bookingId}</Text>
      </View>

      {/* Main Body */}
      <View style={styles.cardBody}>
        <View style={styles.thumbnailWrapper}>
          <ExpoImage
            source={item.image}
            style={styles.thumbnailImage}
            contentFit="cover"
            priority="high"
            cachePolicy="memory-disk"
            transition={0}
          />
        </View>

        <View style={styles.bodyDetails}>
          <Text style={styles.serviceTitle} numberOfLines={2}>
            {item.service}
          </Text>

          <View style={styles.categoryBadgeRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.totalAmountText}>{item.amount}</Text>
            {isCancelled ? (
              <View style={[styles.paidBadge, { backgroundColor: $variables.statusCancelledBg }]}>
                <Text style={[styles.paidBadgeText, { color: $variables.statusCancelledText }]}>
                  {item.statusRaw === 'FAILED' ? 'FAILED' : 'CANCELLED'}
                </Text>
              </View>
            ) : (
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>PAID</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Technician / Professional Info Bar */}
      <View style={styles.cardMetaInfoRow}>
        <View style={styles.metaTechRow}>
          <UserIcon />
          <Text style={styles.metaTechText} numberOfLines={1}>
            {item.technician || (isCancelled ? 'Not Assigned' : 'Assigned Engineer')}
          </Text>
        </View>
        {!isCancelled && (
          item.isReviewed ? (
            <View style={styles.metaRatingWrap}>
              <StarIcon />
              <Text style={styles.metaRatingText}>
                Rated {item.rating ? `${item.rating}/5` : ''}
              </Text>
            </View>
          ) : (
            <Pressable
              style={styles.metaRatingWrap}
              onPress={handleRate}
              hitSlop={6}>
              <StarIcon />
              <Text style={styles.metaRatingText}>Rate Service</Text>
            </Pressable>
          )
        )}
      </View>

      {/* Action Buttons Row (Amazon/Flipkart Style) */}
      <View style={styles.cardActions}>
        {!isCancelled && (
          <Pressable
            style={styles.btnActionSecondary}
            onPress={handleInvoice}
            accessibilityRole="button"
            accessibilityLabel="Download Invoice">
            <Text style={styles.btnActionSecondaryText}>Invoice</Text>
          </Pressable>
        )}

        <Pressable
          style={styles.btnActionSecondary}
          onPress={handleCardPress}
          accessibilityRole="button"
          accessibilityLabel="View Order Details">
          <Text style={styles.btnActionSecondaryText}>View Details</Text>
        </Pressable>

        <Pressable
          style={[styles.btnActionPrimary, isRebooking && { opacity: 0.7 }]}
          onPress={handleRebook}
          disabled={isRebooking}
          accessibilityRole="button"
          accessibilityLabel="Rebook this service">
          <ReorderIcon />
          <Text style={styles.btnActionPrimaryText}>
            {isRebooking ? 'Adding...' : 'Rebook'}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
});
