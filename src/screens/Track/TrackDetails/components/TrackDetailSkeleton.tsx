import { Brand, Radius, Shadow, Spacing } from '@/constants/brand';
import React, { memo, useEffect, useMemo } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function SkeletonBox({
  width,
  height,
  borderRadius = Radius.sm,
  style,
}: {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: object;
}) {
  const opacity = useMemo(() => new Animated.Value(0.35), []);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.85, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 750, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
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

export const TrackDetailSkeleton = memo(function TrackDetailSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={[s.content, { paddingBottom: 40 + insets.bottom }]}
      showsVerticalScrollIndicator={false}>
      {/* 1. Status & Progress Card */}
      <View style={s.card}>
        <View style={s.statusRow}>
          <SkeletonBox width={44} height={44} borderRadius={Radius.md} />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBox width="60%" height={16} />
            <SkeletonBox width="40%" height={12} />
          </View>
          <SkeletonBox width={72} height={28} borderRadius={Radius.full} />
        </View>
        <View style={{ marginVertical: Spacing.md }}>
          <SkeletonBox width="100%" height={6} borderRadius={Radius.full} />
        </View>
        <View style={s.stepperRow}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={s.stepCol}>
              <SkeletonBox width={20} height={20} borderRadius={10} />
              <SkeletonBox width={48} height={9} style={{ marginTop: 4 }} />
            </View>
          ))}
        </View>
      </View>

      {/* 2. Engineer Card */}
      <View style={s.card}>
        <View style={s.engineerRow}>
          <SkeletonBox width={50} height={50} borderRadius={25} />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBox width="55%" height={15} />
            <SkeletonBox width="35%" height={12} />
          </View>
          <SkeletonBox width={56} height={24} borderRadius={Radius.full} />
        </View>
        <View style={s.actionRow}>
          <SkeletonBox width="48%" height={38} borderRadius={Radius.full} />
          <SkeletonBox width="48%" height={38} borderRadius={Radius.full} />
        </View>
      </View>

      {/* 3. Timeline Progress Card */}
      <View style={s.card}>
        <SkeletonBox width="45%" height={15} style={{ marginBottom: Spacing.md }} />
        {[1, 2, 3, 4].map((step, idx) => (
          <View key={step} style={s.timelineItem}>
            <View style={s.timelineIndicatorCol}>
              <SkeletonBox width={16} height={16} borderRadius={8} />
              {idx < 3 && <SkeletonBox width={2} height={36} style={{ marginVertical: 2 }} />}
            </View>
            <View style={{ flex: 1, gap: 4, paddingBottom: idx < 3 ? Spacing.sm : 0 }}>
              <SkeletonBox width="70%" height={13} />
              <SkeletonBox width="50%" height={10} />
            </View>
          </View>
        ))}
      </View>

      {/* 4. Booking Summary Card */}
      <View style={s.card}>
        <SkeletonBox width="50%" height={14} style={{ marginBottom: Spacing.md }} />
        <View style={s.summaryRow}>
          <SkeletonBox width="30%" height={12} />
          <SkeletonBox width="50%" height={12} />
        </View>
        <View style={s.summaryRow}>
          <SkeletonBox width="30%" height={12} />
          <SkeletonBox width="60%" height={12} />
        </View>
        <View style={s.summaryRow}>
          <SkeletonBox width="25%" height={12} />
          <SkeletonBox width="35%" height={14} />
        </View>
      </View>
    </ScrollView>
  );
});

const s = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Brand.offWhite,
  },
  content: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  stepCol: {
    alignItems: 'center',
  },
  engineerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  timelineIndicatorCol: {
    alignItems: 'center',
    width: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
});
