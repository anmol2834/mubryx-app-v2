import { memo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';

function SearchIcon({ focused }: { focused: boolean }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
      stroke={focused ? $variables.primaryDark : $variables.textMuted}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="11" cy="11" r="8" />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Svg>
  );
}

function ClearIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textMuted} strokeWidth="2.5" strokeLinecap="round">
      <Path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const BookingSearchBar = memo(function BookingSearchBar({
  value,
  onChangeText,
  placeholder,
}: Props) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.searchContainer}>
      <View style={[styles.searchInputWrapper, isFocused && styles.searchInputWrapperFocused]}>
        <SearchIcon focused={isFocused} />
        <TextInput
          style={styles.searchInput}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder ?? 'Search in orders, services, booking ID…'}
          placeholderTextColor={$variables.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search bookings"
        />
        {value.length > 0 && (
          <Pressable
            style={styles.searchClearBtn}
            onPress={() => onChangeText('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search text">
            <ClearIcon />
          </Pressable>
        )}
      </View>
    </View>
  );
});
