import { memo, useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { $variables, styles } from '../bookingHistory.styles';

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

const SkeletonCard = memo(function SkeletonCard() {
  return (
    <View style={styles.orderCard}>
      {/* Header shimmer */}
      <View style={styles.cardHeader}>
        <SkeletonBox width={140} height={16} borderRadius={$variables.radius.pill} />
        <SkeletonBox width={90} height={12} />
      </View>

      {/* Body shimmer */}
      <View style={styles.cardBody}>
        <SkeletonBox width={76} height={76} borderRadius={$variables.radius.md} />
        <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
          <SkeletonBox width="85%" height={16} />
          <SkeletonBox width={80} height={14} />
          <SkeletonBox width="60%" height={12} />
          <SkeletonBox width={70} height={18} />
        </View>
      </View>

      {/* Meta shimmer */}
      <View style={styles.cardMetaInfoRow}>
        <SkeletonBox width={130} height={12} />
        <SkeletonBox width={60} height={12} />
      </View>

      {/* Footer shimmer */}
      <View style={styles.cardActions}>
        <SkeletonBox width={70} height={30} borderRadius={$variables.radius.sm} />
        <SkeletonBox width={90} height={30} borderRadius={$variables.radius.sm} />
        <SkeletonBox width={90} height={30} borderRadius={$variables.radius.sm} />
      </View>
    </View>
  );
});

export const SkeletonList = memo(function SkeletonList() {
  return (
    <View style={styles.listContent}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
});
