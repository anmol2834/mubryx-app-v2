import { Brand, Radius, Shadow, Spacing } from '@/constants/brand';
import type { CartItem } from '@/context/CartContext';
import { memo, useCallback } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';

// ─── Icons ────────────────────────────────────────────────────────────────────

function ClockIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={Brand.textMuted} strokeWidth={1.8} />
      <Polyline
        points="12,7 12,12 15,15"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function WarrantyIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={Brand.textMuted} strokeWidth={1.8} />
      <Path
        d="M12 8v4l2 2"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrashIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="3,6 5,6 21,6"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M10 11v6M14 11v6"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
        stroke={Brand.textMuted} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckMarkGreen() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20,6 9,17 4,12"
        stroke="#2E7D32" strokeWidth={2.2}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Cart Item Card ───────────────────────────────────────────────────────────

interface CartItemCardProps {
  item: CartItem;
  onRemove: (itemId: string) => void;
}

export const CartItemCard = memo(function CartItemCard({
  item,
  onRemove,
}: CartItemCardProps) {
  const handleRemove = useCallback(() => onRemove(item.id), [item.id, onRemove]);

  return (
    <View style={styles.cardOuter}>
      <View style={styles.card}>
        {/* Top row: image + content */}
        <View style={styles.topRow}>
          {/* Service image */}
          <View style={styles.imageWrap}>
            <Image
              source={item.image}
              style={styles.image}
              resizeMode="cover"
              accessibilityLabel={item.name}
            />
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Name + price row */}
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.price}>₹{item.price}</Text>
            </View>

            {/* Duration + Warranty chips */}
            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <ClockIcon />
                <Text style={styles.metaText}>{item.duration}</Text>
              </View>
              <View style={styles.metaChip}>
                <WarrantyIcon />
                <Text style={styles.metaText}>30-day warranty</Text>
              </View>
            </View>

            {/* Success highlight */}
            <View style={styles.highlightRow}>
              <CheckMarkGreen />
              <Text style={styles.highlightText}>{item.successHighlight}</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Remove button */}
        <View style={styles.removeClip}>
          <Pressable
            style={({ pressed }) => [
              styles.removeBtn,
              pressed && styles.removeBtnPressed,
            ]}
            onPress={handleRemove}
            accessibilityLabel={`Remove ${item.name} from cart`}
            accessibilityRole="button"
            android_ripple={null}>
            <TrashIcon />
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const IMAGE_SIZE = 68;

const styles = StyleSheet.create({
  cardOuter: {
    marginHorizontal: Spacing.screen,
    borderRadius: Radius.xl,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Brand.white,
  },
  topRow: {
    flexDirection: 'row',
    padding: Spacing.base,
    gap: Spacing.md,
    alignItems: 'flex-start',
  },

  // Image
  imageWrap: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Brand.surface,
    flexShrink: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },

  // Content
  content: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700' as const,
    color: Brand.textPrimary,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Brand.textPrimary,
    letterSpacing: -0.2,
    flexShrink: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Brand.textMuted,
    fontWeight: '400' as const,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  highlightText: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600' as const,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: Brand.borderLight,
    marginHorizontal: Spacing.base,
  },

  // Remove
  removeClip: {
    overflow: 'hidden',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  removeBtnPressed: {
    opacity: 0.5,
    backgroundColor: Brand.surface,
  },
  removeText: {
    fontSize: 13,
    color: Brand.textMuted,
    fontWeight: '500' as const,
  },
});
