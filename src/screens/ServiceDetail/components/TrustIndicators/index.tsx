import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { styles } from '../../serviceDetail.styles';

function ShieldIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke="#2563EB"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points="9,12 11,14 15,10"
        stroke="#2563EB"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ClockIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#16A34A" strokeWidth="1.8" />
      <Polyline
        points="12,7 12,12 15,15"
        stroke="#16A34A"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function AwardIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="6" stroke="#EA580C" strokeWidth="1.8" />
      <Path
        d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"
        stroke="#EA580C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const TrustIndicators = memo(function TrustIndicators() {
  return (
    <View style={styles.trustContainer}>
      <View style={styles.trustItem}>
        <View style={styles.trustIconCircle}>
          <ShieldIcon />
        </View>
        <Text style={styles.trustTitle}>Verified Pros</Text>
        <Text style={styles.trustSubtitle}>Background checked</Text>
      </View>

      <View style={styles.trustItem}>
        <View style={styles.trustIconCircle}>
          <ClockIcon />
        </View>
        <Text style={styles.trustTitle}>On-Time</Text>
        <Text style={styles.trustSubtitle}>Guaranteed arrival</Text>
      </View>

      <View style={styles.trustItem}>
        <View style={styles.trustIconCircle}>
          <AwardIcon />
        </View>
        <Text style={styles.trustTitle}>30-Day Warranty</Text>
        <Text style={styles.trustSubtitle}>On all services</Text>
      </View>
    </View>
  );
});
