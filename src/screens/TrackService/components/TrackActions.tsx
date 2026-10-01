import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Polyline } from 'react-native-svg';
import { $variables, styles } from '../../Track/track.styles';
import type { TrackStageId } from '../../Profile/constants';

function ReorderIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <Polyline points="3 3 3 8 8 8" />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

interface BottomProps {
  currentStage: TrackStageId;
  onHelp: () => void;
  onCancel: () => void;
  onInvoice: () => void;
  onBookAgain: () => void;
  onRate: () => void;
}

export const TrackBottomActions = memo(function TrackBottomActions({
  currentStage,
  onHelp,
  onCancel,
  onInvoice,
  onBookAgain,
  onRate,
}: BottomProps) {
  const isCompleted = currentStage === 'completed';

  return (
    <View style={styles.bottomActionsBar}>
      {isCompleted ? (
        <>
          <Pressable
            style={[styles.btnActionSecondary, { flex: 1, justifyContent: 'center' }]}
            onPress={onInvoice}
            accessibilityRole="button"
            accessibilityLabel="View Tax Invoice">
            <Text style={styles.btnActionSecondaryText}>Invoice</Text>
          </Pressable>

          <Pressable
            style={[styles.btnActionSecondary, { flex: 1, justifyContent: 'center' }]}
            onPress={onRate}
            accessibilityRole="button"
            accessibilityLabel="Rate and review service">
            <StarIcon />
            <Text style={styles.btnActionSecondaryText}>Rate</Text>
          </Pressable>

          <Pressable
            style={[styles.btnActionPrimary, { flex: 1.5, justifyContent: 'center' }]}
            onPress={onBookAgain}
            accessibilityRole="button"
            accessibilityLabel="Rebook this service">
            <ReorderIcon />
            <Text style={styles.btnActionPrimaryText}>Book Again</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Pressable
            style={[styles.btnActionSecondary, { flex: 1, justifyContent: 'center' }]}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel service booking">
            <Text style={[styles.btnActionSecondaryText, { color: '#DC2626' }]}>
              Cancel Booking
            </Text>
          </Pressable>

          <Pressable
            style={[styles.btnActionPrimary, { flex: 1.5, justifyContent: 'center' }]}
            onPress={onHelp}
            accessibilityRole="button"
            accessibilityLabel="Get support or customer help">
            <Text style={styles.btnActionPrimaryText}>Need Help?</Text>
          </Pressable>
        </>
      )}
    </View>
  );
});
