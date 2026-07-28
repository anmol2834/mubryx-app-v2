import React, { memo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';

export const HomeHeader = memo(function HomeHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Left: Logo + Location */}
      <View style={styles.left}>
        <View style={styles.logoRow}>
          <View style={styles.logoMark}>
            <Text style={styles.logoLetter}>M</Text>
          </View>
          <Text style={styles.logoText}>mubryx</Text>
        </View>
        <Pressable style={styles.locationRow} accessibilityLabel="Change location">
          <Text style={styles.locationPin}>📍</Text>
          <Text style={styles.locationText} numberOfLines={1}>New Delhi, India</Text>
          <Text style={styles.locationChevron}>›</Text>
        </Pressable>
      </View>

      {/* Right: Actions */}
      <View style={styles.actions}>
        <Pressable
          style={styles.iconBtn}
          accessibilityLabel="Notifications"
          android_ripple={{ color: Brand.primarySoft, borderless: true }}>
          <Text style={styles.iconEmoji}>🔔</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>3</Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.iconBtn}
          accessibilityLabel="Cart"
          android_ripple={{ color: Brand.primarySoft, borderless: true }}>
          <Text style={styles.iconEmoji}>🛒</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>2</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.md,
    backgroundColor: Brand.white,
    borderBottomWidth: 1,
    borderBottomColor: Brand.borderLight,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoMark: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  logoLetter: {
    color: Brand.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  logoText: {
    ...Typography.h3,
    color: Brand.textPrimary,
    letterSpacing: -0.5,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 1,
  },
  locationPin: {
    fontSize: 11,
  },
  locationText: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
    maxWidth: 160,
  },
  locationChevron: {
    fontSize: 14,
    color: Brand.primary,
    fontWeight: '700',
    marginTop: -1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 18,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Brand.white,
  },
  badgeText: {
    color: Brand.white,
    fontSize: 8,
    fontWeight: '700',
  },
});
