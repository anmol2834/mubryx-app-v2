import { memo, useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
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

function CardSkeleton() {
  return (
    <View style={styles.trackCard}>
      {/* Header shimmer */}
      <View style={styles.trackCardHeader}>
        <SkeletonBox width={130} height={18} borderRadius={$variables.radius.pill} />
        <SkeletonBox width={85} height={12} />
      </View>

      {/* Body shimmer */}
      <View style={styles.trackCardBody}>
        <SkeletonBox width={76} height={76} borderRadius={$variables.radius.md} />
        <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
          <SkeletonBox width="85%" height={16} />
          <SkeletonBox width={90} height={14} />
          <SkeletonBox width={120} height={12} />
          <SkeletonBox width={65} height={18} />
        </View>
      </View>

      {/* Progress bar shimmer */}
      <View style={styles.miniProgressContainer}>
        <SkeletonBox width="100%" height={4} borderRadius={2} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <SkeletonBox width={45} height={10} />
          <SkeletonBox width={45} height={10} />
          <SkeletonBox width={45} height={10} />
          <SkeletonBox width={55} height={10} />
        </View>
      </View>

      {/* Engineer shimmer */}
      <View style={styles.engineerMetaRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <SkeletonBox width={24} height={24} borderRadius={12} />
          <SkeletonBox width={140} height={12} />
        </View>
        <SkeletonBox width={50} height={12} />
      </View>

      {/* Action shimmer */}
      <View style={styles.cardActionsRow}>
        <SkeletonBox width={90} height={32} borderRadius={$variables.radius.sm} />
        <SkeletonBox width={130} height={32} borderRadius={$variables.radius.sm} />
      </View>
    </View>
  );
}

export const TrackListSkeleton = memo(function TrackListSkeleton() {
  return (
    <View style={styles.listContent}>
      <CardSkeleton />
      <CardSkeleton />
    </View>
  );
});
