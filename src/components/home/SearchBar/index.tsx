import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import { POPULAR_SEARCHES } from '@/constants/homeData';
import { memo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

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
        {/* Voice button: overflow:'hidden' clips press highlight, no ripple */}
        <View style={styles.voiceBtnClip}>
          <Pressable
            style={({ pressed }) => [styles.voiceBtn, pressed && styles.voiceBtnPressed]}
            android_ripple={null}
            accessibilityLabel="Voice search">
            <Text style={styles.voiceIcon}>🎙️</Text>
          </Pressable>
        </View>
      </Animated.View>

      {/* Search chips — overflow:'hidden' wrapper clips the press highlight */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContainer}>
        {POPULAR_SEARCHES.map((chip) => (
          <View key={chip} style={styles.chipClip}>
            <Pressable
              style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
              android_ripple={null}>
              <Text style={styles.chipText}>{chip}</Text>
            </Pressable>
          </View>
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
  voiceBtnClip: {
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  voiceBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnPressed: {
    opacity: 0.6,
  },
  voiceIcon: {
    fontSize: 16,
  },
  chipsContainer: {
    gap: Spacing.sm,
    paddingRight: Spacing.screen,
  },
  chipClip: {
    borderRadius: Radius.full,
    overflow: 'hidden',
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Brand.surface,
  },
  chipPressed: {
    backgroundColor: Brand.primarySoft,
  },
  chipText: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
  },
});
