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
  const imageSource = useMemo(
    () =>
      getCategoryAssetSource(
        data.image,
        (data as any).subCategorySlug || (data as any).slug,
        data.title
      ),
    [data.image, (data as any).subCategorySlug, (data as any).slug, data.title]
  );

  return (
    <View style={styles.overviewCard}>
      <View style={styles.overviewContent}>
        <Text style={styles.overviewTitle}>{data.title}</Text>
        <Text style={styles.overviewDescription} numberOfLines={2}>
          {data.description}
        </Text>
      </View>
      <View style={styles.overviewImageBox}>
        <ExpoImage
          source={imageSource}
          contentFit="cover"
          priority="high"
          cachePolicy="memory-disk"
          transition={0}
          style={styles.overviewImage}
        />
      </View>
    </View>
  );
});
