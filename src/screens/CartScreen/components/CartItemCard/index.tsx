import { memo, useCallback } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import type { CartItem } from '@/types/cart';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { $variables, cartStyles } from '../../cart.styles';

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
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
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
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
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

function CheckmarkIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20,6 9,17 4,12"
        stroke={$variables.successDark}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export interface CartItemCardProps {
  item: CartItem;
  onRemove: (itemId: string) => void;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  disabled?: boolean;
}

export const CartItemCard = memo(function CartItemCard({
  item,
  onRemove,
  onUpdateQuantity,
  disabled,
}: CartItemCardProps) {
  const handleRemove = useCallback(() => {
    if (!disabled) onRemove(item.id);
  }, [disabled, item.id, onRemove]);

  const handleIncrement = useCallback(() => {
    if (!disabled && onUpdateQuantity) {
      onUpdateQuantity(item.id, item.quantity + 1);
    }
  }, [disabled, item.id, item.quantity, onUpdateQuantity]);

  const handleDecrement = useCallback(() => {
    if (!disabled && onUpdateQuantity) {
      if (item.quantity > 1) {
        onUpdateQuantity(item.id, item.quantity - 1);
      } else {
        onRemove(item.id);
      }
    }
  }, [disabled, item.id, item.quantity, onRemove, onUpdateQuantity]);

  const imageSource = getCategoryAssetSource(
    item.service?.image,
    (item.service as any)?.subCategorySlug || (item.service as any)?.slug,
    item.service?.title
  );

  const price = item.pricing?.lineTotal ?? (item.unitPrice * item.quantity);

  return (
    <View style={cartStyles.itemCard}>
      {/* Top Row: Thumbnail + Info */}
      <View style={cartStyles.itemTopRow}>
        <View style={cartStyles.itemImageWrap}>
          <Image
            source={imageSource}
            style={cartStyles.itemImage}
            resizeMode="cover"
            accessibilityLabel={item.service?.title || 'Service'}
          />
        </View>

        <View style={cartStyles.itemInfoCol}>
          <View style={cartStyles.itemTitleRow}>
            <Text style={cartStyles.itemTitle} numberOfLines={2}>
              {item.service?.title || 'Service'}
            </Text>
            <Text style={cartStyles.itemPrice}>₹{price}</Text>
          </View>

          <View style={cartStyles.itemMetaRow}>
            <View style={cartStyles.itemBadge}>
              <ClockIcon />
              <Text style={cartStyles.itemBadgeText}>
                {item.service?.duration || '45–60 min'}
              </Text>
            </View>
            <View style={cartStyles.itemWarrantyBadge}>
              <ShieldCheckIcon />
              <Text style={cartStyles.itemWarrantyText}>30-Day Warranty</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Action Row: Feature Tag + Stepper + Remove */}
      <View style={cartStyles.itemBottomRow}>
        <View style={cartStyles.itemFeatureWrap}>
          <CheckmarkIcon />
          <Text style={cartStyles.itemFeatureText}>Free Doorstep Visit</Text>
        </View>

        <View style={cartStyles.itemActionsWrap}>
          {onUpdateQuantity && (
            <View style={cartStyles.stepperBox}>
              <Pressable
                style={({ pressed }) => [
                  cartStyles.stepperBtn,
                  pressed && { opacity: 0.6 },
                  disabled && { opacity: 0.4 },
                ]}
                onPress={handleDecrement}
                disabled={disabled}
                accessibilityLabel="Decrease quantity"
                hitSlop={4}>
                <Text style={cartStyles.stepperBtnText}>−</Text>
              </Pressable>

              <Text style={cartStyles.stepperValue}>{item.quantity}</Text>

              <Pressable
                style={({ pressed }) => [
                  cartStyles.stepperBtn,
                  pressed && { opacity: 0.6 },
                  disabled && { opacity: 0.4 },
                ]}
                onPress={handleIncrement}
                disabled={disabled}
                accessibilityLabel="Increase quantity"
                hitSlop={4}>
                <Text style={cartStyles.stepperBtnText}>+</Text>
              </Pressable>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              cartStyles.removeBtn,
              pressed && { opacity: 0.6 },
              disabled && { opacity: 0.4 },
            ]}
            onPress={handleRemove}
            disabled={disabled}
            hitSlop={8}
            accessibilityLabel={`Remove ${item.service?.title}`}>
            <TrashIcon />
            <Text style={cartStyles.removeBtnText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});
