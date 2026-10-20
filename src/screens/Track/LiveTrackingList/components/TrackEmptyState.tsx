import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { $variables, styles } from '../../track.styles';

function RadarMapIcon() {
  return (
    <Svg width={44} height={44} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <Circle cx="12" cy="9" r="3" />
      <Line x1="12" y1="22" x2="12" y2="22.01" strokeWidth="3" />
    </Svg>
  );
}

interface Props {
  onBookService?: () => void;
}

export const TrackEmptyState = memo(function TrackEmptyState({ onBookService }: Props) {
  return (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconWrap, { backgroundColor: $variables.primaryLight, borderColor: '#BFDBFE' }]}>
        <RadarMapIcon />
      </View>
      <Text style={styles.emptyTitle}>No Active Tracking</Text>
      <Text style={styles.emptySubtitle}>
        You don&apos;t have any ongoing or upcoming service appointments in progress right now.
      </Text>
      {onBookService && (
        <Pressable
          onPress={onBookService}
          style={styles.emptyBtn}
          accessibilityRole="button"
          accessibilityLabel="Explore and Book Services">
          <Text style={styles.emptyBtnText}>Explore Services</Text>
        </Pressable>
      )}
    </View>
  );
});
