import { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { $variables } from '../cart.styles';

const SkeletonBlock = memo(function SkeletonBlock({
  width,
  height,
  borderRadius = $variables.radiusMd,
  style,
}: {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: any;
}) {
  const pulseAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: '#E2E8F0',
          opacity: pulseAnim,
        },
        style,
      ]}
    />
  );
});

export const CartSkeleton = memo(function CartSkeleton() {
  return (
    <View style={s.container}>
      {/* Deliver To Strip Skeleton */}
      <View style={s.deliverToStrip}>
        <SkeletonBlock width={120} height={14} borderRadius={4} />
        <SkeletonBlock width={60} height={14} borderRadius={4} />
      </View>

      {/* Cart Item Cards Skeletons */}
      <View style={s.itemList}>
        {[0, 1].map((i) => (
          <View key={i} style={s.itemCard}>
            <View style={s.itemHeader}>
              <SkeletonBlock width={76} height={76} borderRadius={$variables.radiusMd} />
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonBlock width="85%" height={16} borderRadius={4} />
                <SkeletonBlock width="45%" height={16} borderRadius={4} />
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                  <SkeletonBlock width={64} height={14} borderRadius={4} />
                  <SkeletonBlock width={80} height={14} borderRadius={4} />
                </View>
              </View>
            </View>
            <View style={s.itemFooter}>
              <SkeletonBlock width={90} height={16} borderRadius={4} />
              <SkeletonBlock width={84} height={28} borderRadius={$variables.radiusMd} />
            </View>
          </View>
        ))}
      </View>

      {/* Order Summary Skeleton Card */}
      <View style={s.summaryCard}>
        <SkeletonBlock width={130} height={18} borderRadius={4} />
        <View style={s.row}>
          <SkeletonBlock width="40%" height={14} borderRadius={4} />
          <SkeletonBlock width="25%" height={14} borderRadius={4} />
        </View>
        <View style={s.row}>
          <SkeletonBlock width="50%" height={14} borderRadius={4} />
          <SkeletonBlock width="20%" height={14} borderRadius={4} />
        </View>
        <View style={s.divider} />
        <View style={s.row}>
          <SkeletonBlock width="35%" height={18} borderRadius={4} />
          <SkeletonBlock width="30%" height={18} borderRadius={4} />
        </View>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 8,
    gap: 12,
  },
  deliverToStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  itemCard: {
    padding: 16,
    borderRadius: $variables.radiusLg,
    backgroundColor: $variables.white,
    borderWidth: 1,
    borderColor: $variables.border,
    gap: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  summaryCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: $variables.radiusLg,
    backgroundColor: $variables.white,
    borderWidth: 1,
    borderColor: $variables.border,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },
});
