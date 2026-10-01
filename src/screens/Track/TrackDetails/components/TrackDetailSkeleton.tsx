import { memo, useEffect, useRef } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { $variables, styles } from '../../track.styles';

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
  const opacity = useRef(new Animated.Value(0.35)).current;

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

export const TrackDetailSkeleton = memo(function TrackDetailSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
      showsVerticalScrollIndicator={false}>
      {/* 1. Hero Arrival Banner Shimmer */}
      <View style={styles.heroCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <SkeletonBox width={130} height={20} borderRadius={$variables.radius.pill} />
          <SkeletonBox width={80} height={16} borderRadius={$variables.radius.xs} />
        </View>
        <SkeletonBox width="80%" height={22} style={{ marginBottom: 6 }} />
        <SkeletonBox width="50%" height={14} style={{ marginBottom: 12 }} />
        <SkeletonBox width="100%" height={40} borderRadius={$variables.radius.md} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <SkeletonBox width={52} height={52} borderRadius={$variables.radius.sm} />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBox width="85%" height={16} />
            <SkeletonBox width="45%" height={12} />
          </View>
        </View>
      </View>

      {/* 2. Timeline Stepper Shimmer */}
      <View style={styles.sectionCard}>
        <SkeletonBox width={140} height={16} style={{ marginBottom: 16 }} />
        {[1, 2, 3, 4].map(key => (
          <View key={key} style={{ flexDirection: 'row', gap: 12, marginBottom: 18 }}>
            <SkeletonBox width={24} height={24} borderRadius={12} />
            <View style={{ flex: 1, gap: 6 }}>
              <SkeletonBox width="60%" height={14} />
              <SkeletonBox width="80%" height={11} />
            </View>
          </View>
        ))}
      </View>

      {/* 3. Engineer Profile Shimmer */}
      <View style={styles.sectionCard}>
        <SkeletonBox width={160} height={16} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <SkeletonBox width={48} height={48} borderRadius={24} />
            <View style={{ gap: 6 }}>
              <SkeletonBox width={120} height={15} />
              <SkeletonBox width={80} height={12} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <SkeletonBox width={36} height={36} borderRadius={18} />
            <SkeletonBox width={36} height={36} borderRadius={18} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
});
