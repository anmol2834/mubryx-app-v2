import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useLocation } from '@/context/LocationContext';
import { $variables } from '../../checkout.styles';

function BackArrow() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M12 5l-7 7 7 7"
        stroke={$variables.textPrimary}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LockBadgeIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LocationPinIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="9" r="2.5" stroke={$variables.primary} strokeWidth={2} />
    </Svg>
  );
}

interface CheckoutHeaderProps {
  onBack: () => void;
}

export const CheckoutHeader = memo(function CheckoutHeader({ onBack }: CheckoutHeaderProps) {
  const insets = useSafeAreaInsets();
  const { address } = useLocation();
  const locationLabel = address?.shortLabel || address?.area || address?.city || 'Selected Location';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 4 }]}>
      <Pressable
        style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
        onPress={onBack}
        accessibilityLabel="Go back"
        accessibilityRole="button"
        hitSlop={8}>
        <BackArrow />
      </Pressable>

      <View style={styles.centerCol}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Order Checkout</Text>
          <View style={styles.securePill}>
            <LockBadgeIcon />
            <Text style={styles.secureText}>100% SECURE</Text>
          </View>
        </View>
        <View style={styles.locationRow}>
          <LocationPinIcon />
          <Text style={styles.locationText} numberOfLines={1}>
            {locationLabel}
          </Text>
        </View>
      </View>

      <View style={styles.spacer} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: $variables.spacingBase,
    paddingBottom: 12,
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  backBtnPressed: {
    opacity: 0.7,
  },
  centerCol: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  securePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: $variables.successBorder,
  },
  secureText: {
    fontSize: 9,
    fontWeight: '800',
    color: $variables.successDark,
    letterSpacing: 0.2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textSecondary,
    maxWidth: 180,
  },
  spacer: {
    width: 38,
  },
});
