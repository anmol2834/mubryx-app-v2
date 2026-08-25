import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useLocation } from '@/context/LocationContext';
import { useAuthStore } from '@/store/authStore';
import React, { memo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

function LocationPermissionIcon() {
  return (
    <Svg width={56} height={56} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        stroke={Brand.primary}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="9" r="2.5" stroke={Brand.primary} strokeWidth={1.8} />
    </Svg>
  );
}

export const LocationPermissionGate = memo(function LocationPermissionGate() {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const { permissionStatus, isInitializing, requestLocationPermission } = useLocation();
  const [requesting, setRequesting] = useState(false);

  // Only enforce gate when user is authenticated and permission is not granted
  if (isLoading || !user || isInitializing || permissionStatus === 'granted') {
    return null;
  }

  const handleGrant = async () => {
    setRequesting(true);
    try {
      await requestLocationPermission();
    } finally {
      setRequesting(false);
    }
  };

  return (
    <Modal visible animationType="fade" transparent={false} statusBarTranslucent>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <LocationPermissionIcon />
          </View>

          <Text style={styles.title}>Location Permission Required</Text>
          <Text style={styles.description}>
            Mubryx requires your GPS location to match nearby technicians, display accurate local pricing, and deliver services to your exact address.
          </Text>

          <View style={styles.benefitList}>
            <Text style={styles.benefitItem}>• Instant nearby technician matching</Text>
            <Text style={styles.benefitItem}>• Accurate address auto-detection</Text>
            <Text style={styles.benefitItem}>• Real-time technician tracking</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={handleGrant}
            disabled={requesting}>
            {requesting ? (
              <ActivityIndicator color={Brand.white} size="small" />
            ) : (
              <Text style={styles.btnText}>Enable Location Access</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.screen,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.lg,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.h2,
    color: Brand.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    fontWeight: '800',
  },
  description: {
    ...Typography.body,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  benefitList: {
    width: '100%',
    backgroundColor: Brand.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 6,
    marginBottom: Spacing.xl,
  },
  benefitItem: {
    ...Typography.smallMedium,
    color: Brand.textPrimary,
    fontWeight: '600',
  },
  btn: {
    width: '100%',
    backgroundColor: Brand.primary,
    paddingVertical: 16,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    opacity: 0.85,
  },
  btnText: {
    ...Typography.h4,
    color: Brand.white,
    fontWeight: '700',
  },
});
