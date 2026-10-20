import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Rect,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  G,
  Ellipse,
} from 'react-native-svg';

export const HeaderIllustration: React.FC = React.memo(function HeaderIllustration() {
  return (
    <View style={styles.container}>
      <Svg width={110} height={76} viewBox="0 0 110 76" fill="none">
        <Defs>
          <LinearGradient id="pinGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#2563EB" />
            <Stop offset="100%" stopColor="#1D4ED8" />
          </LinearGradient>
          <LinearGradient id="vanGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#E2E8F0" />
          </LinearGradient>
          <LinearGradient id="windshieldGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#1E293B" />
            <Stop offset="100%" stopColor="#334155" />
          </LinearGradient>
        </Defs>

        {/* Subtle Map / Grid Route Lines */}
        <Path
          d="M10 28 Q45 22 75 32 T105 18"
          stroke="#DBEAFE"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <Path
          d="M25 45 C45 35 65 52 95 38"
          stroke="#E2E8F0"
          strokeWidth="1.2"
        />

        {/* Ground shadow for the van */}
        <Ellipse cx="58" cy="68" rx="34" ry="4" fill="#000000" fillOpacity="0.08" />

        {/* ─── Modern Delivery Van ─── */}
        <G transform="translate(24, 34)">
          {/* Main Van Body */}
          <Path
            d="M5 28 L5 8 C5 5.5 7 3.5 9.5 3.5 L46 3.5 C47.5 3.5 49 4.2 50 5.5 L58 15 C59 16.2 59.5 17.8 59.5 19.5 L59.5 28 C59.5 29.5 58.5 30.5 57 30.5 L5 30.5 C3.5 30.5 2.5 29.5 2.5 28 Z"
            fill="url(#vanGrad)"
            stroke="#CBD5E1"
            strokeWidth="1"
          />

          {/* Cabin Windshield */}
          <Path
            d="M45.5 6 L49 14.5 L56 14.5 L50 6.5 Z"
            fill="url(#windshieldGrad)"
          />

          {/* Side Cabin Window */}
          <Rect
            x="36"
            y="6"
            width="8"
            height="8.5"
            rx="1.5"
            fill="url(#windshieldGrad)"
          />

          {/* Van Side Logo / Stripe */}
          <Rect x="14" y="10" width="16" height="5" rx="1.5" fill="#2563EB" fillOpacity="0.85" />
          <Rect x="14" y="17.5" width="9" height="2" rx="1" fill="#94A3B8" />

          {/* Front Bumper & Headlight */}
          <Rect x="58.5" y="22" width="2" height="4" rx="1" fill="#F59E0B" />
          <Rect x="58" y="27" width="2.5" height="3" rx="1" fill="#475569" />

          {/* Back light */}
          <Rect x="2.5" y="18" width="2" height="5" rx="1" fill="#EF4444" />

          {/* Wheels (Rear & Front) */}
          {/* Rear Wheel */}
          <Circle cx="16" cy="30" r="5.5" fill="#1E293B" />
          <Circle cx="16" cy="30" r="2.8" fill="#94A3B8" />
          <Circle cx="16" cy="30" r="1.2" fill="#E2E8F0" />

          {/* Front Wheel */}
          <Circle cx="48" cy="30" r="5.5" fill="#1E293B" />
          <Circle cx="48" cy="30" r="2.8" fill="#94A3B8" />
          <Circle cx="48" cy="30" r="1.2" fill="#E2E8F0" />
        </G>

        {/* ─── Blue Location Pin ─── */}
        <G transform="translate(86, 4)">
          {/* Pin drop shadow on map */}
          <Ellipse cx="7" cy="27" rx="3.5" ry="1.5" fill="#1D4ED8" fillOpacity="0.2" />

          {/* Pin Body */}
          <Path
            d="M7 0 C3.13 0 0 3.13 0 7 C0 12.25 7 24 7 24 C7 24 14 12.25 14 7 C14 3.13 10.87 0 7 0 Z"
            fill="url(#pinGrad)"
          />
          {/* Pin Center Circle */}
          <Circle cx="7" cy="7" r="2.8" fill="#FFFFFF" />
        </G>
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 110,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
