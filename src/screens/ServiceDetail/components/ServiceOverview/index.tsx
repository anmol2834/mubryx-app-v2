// No Reanimated — plain View, no FadeInDown entrance animation.

import { Brand, Radius, Spacing } from '@/constants/brand';
import { ServiceDetailData } from '@/constants/serviceDetail';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { Image } from 'expo-image';
import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const DEFAULT_PLACEHOLDER = require('@/assets/images/service-placeholder.png');

interface ServiceOverviewProps {
  data: ServiceDetailData;
}

export const ServiceOverview = memo(function ServiceOverview({ data }: ServiceOverviewProps) {
  const imageSource = useMemo(
    () => getCategoryAssetSource(data.image, null, data.title),
    [data.image, data.title]
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>
        <Text style={styles.title}>{data.title}</Text>
        <Text style={styles.description} numberOfLines={3}>{data.description}</Text>
      </View>
      <View style={[styles.imageBox, { backgroundColor: data.bgColor || '#EEF6FF' }]}>
        <Image 
          source={imageSource} 
          placeholder={DEFAULT_PLACEHOLDER}
          contentFit="cover"
          transition={150}
          cachePolicy="disk"
          style={styles.image} 
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.screen,
    marginTop: Spacing.base,
    backgroundColor: Brand.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    gap: Spacing.base,
    borderWidth: 1,
    borderColor: Brand.borderLight,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Brand.textPrimary,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 13,
    color: Brand.textSecondary,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  imageBox: {
    width: 80,
    height: 80,
    borderRadius: Radius.md,
    overflow: 'hidden',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
