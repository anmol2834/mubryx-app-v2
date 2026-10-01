import { memo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polyline } from 'react-native-svg';
import { $variables, styles } from '../bookingHistory.styles';
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type FilterOption,
  type SortOption,
} from '../mockData';

function SortIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 6h18M7 12h10M11 18h2" />
    </Svg>
  );
}

function ChevronDown() {
  return (
    <Svg width={11} height={11} viewBox="0 0 24 24" fill="none"
      stroke={$variables.textSecondary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="6 9 12 15 18 9" />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="20 6 9 17 4 12" />
    </Svg>
  );
}

interface Props {
  filter: FilterOption;
  sort: SortOption;
  onFilterChange: (f: FilterOption) => void;
  onSortChange: (s: SortOption) => void;
}

export const BookingFilterBar = memo(function BookingFilterBar({
  filter,
  sort,
  onFilterChange,
  onSortChange,
}: Props) {
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const activeSort = SORT_OPTIONS.find(o => o.key === sort) || SORT_OPTIONS[0];

  return (
    <View style={styles.filterBarContainer}>
      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterChipsScroll}>
        {FILTER_OPTIONS.map(opt => {
          const isActive = filter === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => onFilterChange(opt.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}>
              <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sort button */}
      <Pressable
        style={styles.sortBtn}
        onPress={() => setSortModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`Sort by: ${activeSort.label}`}>
        <SortIcon />
        <Text style={styles.sortBtnText} numberOfLines={1}>
          {activeSort.label}
        </Text>
        <ChevronDown />
      </Pressable>

      {/* Pure React Native Sort Modal */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
        statusBarTranslucent>
        <Pressable style={sheetStyles.overlay} onPress={() => setSortModalVisible(false)}>
          <View style={sheetStyles.sheet}>
            <View style={sheetStyles.sheetHandle} />
            <Text style={sheetStyles.sheetTitle}>Sort Bookings</Text>
            {SORT_OPTIONS.map(opt => {
              const isSelected = sort === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  style={sheetStyles.sheetRow}
                  onPress={() => {
                    onSortChange(opt.key);
                    setSortModalVisible(false);
                  }}>
                  <Text style={[sheetStyles.sheetRowText, isSelected && sheetStyles.sheetRowTextActive]}>
                    {opt.label}
                  </Text>
                  {isSelected && <CheckIcon />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
});

const sheetStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: $variables.white,
    borderTopLeftRadius: $variables.radius.xl,
    borderTopRightRadius: $variables.radius.xl,
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: $variables.spacing.md,
    paddingBottom: $variables.spacing.xxl,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: $variables.borderMedium,
    alignSelf: 'center',
    marginBottom: $variables.spacing.md,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: $variables.textPrimary,
    marginBottom: $variables.spacing.sm,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: $variables.divider,
  },
  sheetRowText: {
    fontSize: 14,
    color: $variables.textSecondary,
    fontWeight: '500',
  },
  sheetRowTextActive: {
    color: $variables.primaryDark,
    fontWeight: '700',
  },
});
