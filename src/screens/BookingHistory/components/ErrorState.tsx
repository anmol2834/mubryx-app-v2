import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';

function ErrorIcon() {
  return (
    <Svg width={36} height={36} viewBox="0 0 24 24" fill="none"
      stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <Path d="M12 9v4M12 17h.01" />
    </Svg>
  );
}

interface Props {
  onRetry: () => void;
}

export const ErrorState = memo(function ErrorState({ onRetry }: Props) {
  return (
    <View style={styles.stateContainer}>
      <View style={[styles.stateIconWrap, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
        <ErrorIcon />
      </View>
      <Text style={styles.stateTitle}>Unable to Load Bookings</Text>
      <Text style={styles.stateSubtitle}>
        Something went wrong while connecting to our servers. Please check your internet connection and try again.
      </Text>
      <Pressable
        style={styles.stateBtnPrimary}
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry loading bookings">
        <Text style={styles.stateBtnPrimaryText}>Try Again</Text>
      </Pressable>
    </View>
  );
});
