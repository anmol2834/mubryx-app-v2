import { memo, useMemo } from 'react';
import { Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { ServiceDetailData } from '@/constants/serviceDetail';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { styles } from '../../serviceDetail.styles';

interface ServiceOverviewProps {
  data: ServiceDetailData;
}

export const ServiceOverview = memo(function ServiceOverview({ data }: ServiceOverviewProps) {
  const subCategorySlug = (data as any).subCategorySlug;
  const slug = (data as any).slug;
  const { image, title, description } = data;

  const imageSource = useMemo(
    () => getCategoryAssetSource(image, subCategorySlug || slug, title),
    [image, subCategorySlug, slug, title]
  );

  return (
    <View style={styles.overviewCard}>
      <View style={styles.overviewContent}>
        <View style={styles.overviewBadge}>
          <Text style={styles.overviewBadgeText}>MUBRYX ASSURED</Text>
        </View>
        <Text style={styles.overviewTitle}>{title}</Text>
        <Text style={styles.overviewDescription} numberOfLines={2}>
          {description}
        </Text>
      </View>
      <View style={styles.overviewImageBox}>
        <ExpoImage
          source={imageSource}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={100}
          style={styles.overviewImage}
        />
      </View>
    </View>
  );
});
