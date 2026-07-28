import React, { memo, useRef, useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  StyleSheet, Animated,
} from 'react-native';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';
import { POPULAR_SEARCHES } from '@/constants/homeData';

export const SearchBar = memo(function SearchBar() {
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.spring(borderAnim, { toValue: 1, useNativeDriver: false, speed: 20 }).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.spring(borderAnim, { toValue: 0, useNativeDriver: false, speed: 20 }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Brand.border, Brand.primary],
  });
  const shadowOpacity = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.15],
  });

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.searchContainer, { borderColor, shadowOpacity }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.input}
          placeholder="Search AC Repair, Refrigerator..."
          placeholderTextColor={Brand.textMuted}
          onFocus={onFocus}
          onBlur={onBlur}
          returnKeyType="search"
          accessibilityLabel="Search services"
        />
        <Pressable
          style={styles.voiceBtn}
          accessibilityLabel="Voice search"
          android_ripple={{ color: Brand.primarySoft, borderless: true }}>
          <Text style={styles.voiceIcon}>🎙️</Text>
        </Pressable>
      </Animated.View>

      {/* Popular search chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContainer}>
        {POPULAR_SEARCHES.map((chip) => (
          <Pressable
            key={chip}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
            android_ripple={{ color: Brand.primarySoft }}>
            <Text style={styles.chipText}>{chip}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
    backgroundColor: Brand.white,
    gap: Spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.base,
    paddingVertical: 2,
    gap: Spacing.sm,
    shadowColor: Brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
  },
  searchIcon: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Brand.textPrimary,
    paddingVertical: 10,
  },
  voiceBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceIcon: {
    fontSize: 16,
  },
  chipsContainer: {
    gap: Spacing.sm,
    paddingRight: Spacing.screen,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  chipPressed: {
    backgroundColor: Brand.primarySoft,
    borderColor: Brand.primary,
  },
  chipText: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
  },
});
