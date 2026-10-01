import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { $variables, styles } from '../../Track/track.styles';

function BackIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="15 18 9 12 15 6"
        stroke={$variables.textPrimary}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface Props {
  bookingId: string;
  onBack: () => void;
}

export const TrackHeader = memo(function TrackHeader({ bookingId, onBack }: Props) {
  const displayId =
    bookingId && bookingId !== '...'
      ? bookingId.startsWith('MBX') || bookingId.startsWith('#MBX')
        ? bookingId
        : `#MBX-${bookingId.slice(-6).toUpperCase()}`
      : bookingId;

  return (
    <View style={styles.detailHeader}>
      <View style={styles.detailHeaderLeft}>
        <Pressable
          style={styles.detailBackBtn}
          onPress={onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <BackIcon />
        </Pressable>
        <View>
          <Text style={styles.detailHeaderTitle}>Track Service</Text>
          <Text style={styles.detailHeaderSubtitle}>{displayId}</Text>
        </View>
      </View>
    </View>
  );
});
