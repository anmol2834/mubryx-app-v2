import { memo, useEffect, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import { $variables, styles } from '../serviceDetail.styles';

function SkeletonBox({
  width,
  height,
  borderRadius = $variables.radius.sm,
  style,
}: {
  width?: number | string;
  height: number;
  borderRadius?: number;
  style?: object;
}) {
  const [opacity] = useState(() => new Animated.Value(0.35));

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width ?? '100%',
          height,
          borderRadius,
          backgroundColor: '#E2E8F0',
        },
        { opacity },
        style,
      ]}
    />
  );
}

export function CardSkeleton() {
  return (
    <View style={styles.cardContainer}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <SkeletonBox width={78} height={78} borderRadius={$variables.radius.md} />
        <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
          <SkeletonBox width="80%" height={16} />
          <SkeletonBox width="40%" height={14} />
          <SkeletonBox width="90%" height={12} />
          <SkeletonBox width="50%" height={12} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: $variables.divider }}>
        <SkeletonBox width={140} height={14} />
        <SkeletonBox width={64} height={28} borderRadius={$variables.radius.sm} />
      </View>
    </View>
  );
}

export const ServiceDetailSkeleton = memo(function ServiceDetailSkeleton() {
  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* 1. Overview banner shimmer */}
      <View style={[styles.overviewCard, { justifyContent: 'space-between' }]}>
        <View style={{ flex: 1, gap: 8 }}>
          <SkeletonBox width="70%" height={22} />
          <SkeletonBox width="90%" height={14} />
        </View>
        <SkeletonBox width={80} height={80} borderRadius={$variables.radius.md} />
      </View>

      {/* 2. Trust badges shimmer */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <SkeletonBox width={40} height={40} borderRadius={20} />
          <SkeletonBox width={60} height={10} />
        </View>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <SkeletonBox width={40} height={40} borderRadius={20} />
          <SkeletonBox width={60} height={10} />
        </View>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <SkeletonBox width={40} height={40} borderRadius={20} />
          <SkeletonBox width={60} height={10} />
        </View>
      </View>

      {/* 3. Section Title shimmer */}
      <View style={{ paddingHorizontal: $variables.spacing.screen, marginVertical: 8 }}>
        <SkeletonBox width={160} height={20} style={{ marginBottom: 4 }} />
        <SkeletonBox width={220} height={12} />
      </View>

      {/* 4. Product cards shimmer */}
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </ScrollView>
  );
});
