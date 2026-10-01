import React, { memo, useCallback } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import type { CartItem } from '@/types/cart';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { $variables, checkoutStyles } from '../../checkout.styles';

function ClockIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={$variables.textMuted} strokeWidth={2} />
      <Polyline
        points="12,7 12,12 15,15"
        stroke={$variables.textMuted}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShieldCheckIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={$variables.success}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points="9,12 11,14 15,10"
        stroke={$variables.success}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrashIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="3,6 5,6 21,6"
        stroke={$variables.error}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke={$variables.error}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
        stroke={$variables.error}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface ServiceRowProps {
  item: CartItem;
  onRemove: (id: string) => void;
}

const ServiceRow = memo(function ServiceRow({ item, onRemove }: ServiceRowProps) {
  const handleRemove = useCallback(() => onRemove(item.id), [item.id, onRemove]);
  const title = item.service?.title || 'Service';
  const price = (item.pricing?.unitPrice ?? item.unitPrice ?? 0) * (item.quantity || 1);
  const duration = item.service?.duration || '45–60 min';
  const imageProp = getCategoryAssetSource(
    item.service?.image,
    (item.service as any)?.subCategorySlug || (item.service as any)?.slug,
    item.service?.title
  );

  return (
    <View style={checkoutStyles.serviceItemCard}>
      <View style={checkoutStyles.serviceItemImageWrap}>
        <Image source={imageProp} style={checkoutStyles.serviceItemImage} resizeMode="cover" />
      </View>
      <View style={checkoutStyles.serviceItemInfo}>
        <View style={checkoutStyles.serviceItemTitleRow}>
          <Text style={checkoutStyles.serviceItemTitle} numberOfLines={2}>
            {title}
          </Text>
          <Text style={checkoutStyles.serviceItemPrice}>₹{price}</Text>
        </View>

        <View style={checkoutStyles.serviceItemMetaRow}>
          <View style={checkoutStyles.serviceItemBadge}>
            <ClockIcon />
            <Text style={checkoutStyles.serviceItemBadgeText}>{duration}</Text>
          </View>
          <View style={checkoutStyles.serviceItemWarrantyBadge}>
            <ShieldCheckIcon />
            <Text style={checkoutStyles.serviceItemWarrantyText}>30-Day Guarantee</Text>
          </View>
        </View>

        <View style={checkoutStyles.serviceItemActions}>
          <Text style={checkoutStyles.serviceItemQuantityText}>
            Qty: {item.quantity || 1}
          </Text>
          <Pressable
            style={({ pressed }) => [
              checkoutStyles.serviceItemRemoveBtn,
              pressed && { opacity: 0.6 },
            ]}
            onPress={handleRemove}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${title}`}>
            <TrashIcon />
            <Text style={checkoutStyles.serviceItemRemoveText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

interface ServiceListProps {
  items: CartItem[];
  onRemove: (id: string) => void;
  onBrowse: () => void;
}

export const ServiceList = memo(function ServiceList({
  items,
  onRemove,
  onBrowse,
}: ServiceListProps) {
  if (items.length === 0) {
    return (
      <View style={[checkoutStyles.card, styles.emptyWrap]}>
        <Text style={styles.emptyEmoji}>📦</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySub}>Add services to schedule a professional technician.</Text>
        <Pressable
          style={({ pressed }) => [styles.browseBtn, pressed && { opacity: 0.85 }]}
          onPress={onBrowse}>
          <Text style={styles.browseBtnText}>Browse Services</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={checkoutStyles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Order Items</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
      </View>

      {items.map((item, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && <View style={checkoutStyles.cardDivider} />}
          <ServiceRow item={item} onRemove={onRemove} />
        </React.Fragment>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  heading: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.2,
  },
  countBadge: {
    backgroundColor: $variables.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  countText: {
    fontSize: 10,
    fontWeight: '800',
    color: $variables.primary,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  emptySub: {
    fontSize: 12,
    color: $variables.textMuted,
    textAlign: 'center',
  },
  browseBtn: {
    marginTop: 8,
    backgroundColor: $variables.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: $variables.radiusMd,
  },
  browseBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },
});
