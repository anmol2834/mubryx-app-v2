import { memo } from 'react';
import { Text, View } from 'react-native';
import { styles } from '../../serviceDetail.styles';

interface ServiceSelectionHeaderProps {
  serviceTitle: string;
  selectedCount: number;
}

export const ServiceSelectionHeader = memo(function ServiceSelectionHeader({
  serviceTitle,
  selectedCount,
}: ServiceSelectionHeaderProps) {
  return (
    <View style={styles.sectionHeaderContainer}>
      <Text style={styles.sectionTitle}>Select {serviceTitle}</Text>
      <Text style={styles.sectionSubtitle}>
        {selectedCount > 0
          ? `${selectedCount} ${selectedCount === 1 ? 'service' : 'services'} added to booking`
          : 'Choose one or more services based on your requirement.'}
      </Text>
    </View>
  );
});
