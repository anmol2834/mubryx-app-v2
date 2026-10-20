import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import type { ScheduleMode } from '../../hooks/useCheckout';
import { $variables, checkoutStyles } from '../../checkout.styles';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_H * 0.76;

// ─── Constants ────────────────────────────────────────────────────────────────
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MORNING_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM'];
const AFTERNOON_SLOTS = ['12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM'];
const EVENING_SLOTS = ['04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM'];

function buildNextDays(count: number): Date[] {
  const today = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function BoltIcon({ color = $variables.primary }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CalendarIcon({ color = $variables.primary }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function RadioSelectedIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={$variables.primary} strokeWidth={2} />
      <Circle cx="12" cy="12" r="5" fill={$variables.primary} />
    </Svg>
  );
}

function RadioEmptyIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={$variables.borderMedium} strokeWidth={2} />
    </Svg>
  );
}

function ClockIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={$variables.primary} strokeWidth={2} />
      <Polyline
        points="12,7 12,12 15,15"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Slot Group ───────────────────────────────────────────────────────────────
const TimeSlotGroup = memo(function TimeSlotGroup({
  label,
  slots,
  selected,
  onSelect,
}: {
  label: string;
  slots: string[];
  selected: string | null;
  onSelect: (s: string) => void;
}) {
  return (
    <View style={timeStyles.group}>
      <Text style={timeStyles.groupLabel}>{label}</Text>
      <View style={timeStyles.grid}>
        {slots.map((slot) => {
          const active = selected === slot;
          return (
            <Pressable
              key={slot}
              style={[timeStyles.slot, active && timeStyles.slotActive]}
              onPress={() => onSelect(slot)}>
              <Text style={[timeStyles.slotText, active && timeStyles.slotTextActive]}>
                {slot}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const timeStyles = StyleSheet.create({
  group: { marginBottom: 14 },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slot: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: $variables.radiusMd,
    borderWidth: 1.5,
    borderColor: $variables.border,
    backgroundColor: $variables.white,
    minWidth: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotActive: {
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
  },
  slotText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  slotTextActive: {
    color: $variables.primary,
    fontWeight: '800',
  },
});

// ─── ScheduleCard ─────────────────────────────────────────────────────────────
interface ScheduleCardProps {
  mode: ScheduleMode;
  selectedDate: Date | null;
  selectedTime: string | null;
  onModeChange: (m: ScheduleMode) => void;
  onOpenSheet: () => void;
}

export const ScheduleCard = memo(function ScheduleCard({
  mode,
  selectedDate,
  selectedTime,
  onModeChange,
  onOpenSheet,
}: ScheduleCardProps) {
  const hasScheduled = selectedDate !== null && selectedTime !== null;
  const scheduledLabel = hasScheduled
    ? `${DAYS_SHORT[selectedDate!.getDay()]}, ${selectedDate!.getDate()} ${MONTHS_SHORT[selectedDate!.getMonth()]} · ${selectedTime}`
    : 'Tap to pick date & time slot';

  return (
    <View style={checkoutStyles.card}>
      <Text style={styles.cardHeading}>Delivery & Service Slot</Text>

      {/* Tabs */}
      <View style={checkoutStyles.scheduleModeRow}>
        {/* Instant / ASAP */}
        <Pressable
          style={[
            checkoutStyles.scheduleModeTab,
            mode === 'asap' && checkoutStyles.scheduleModeTabActive,
          ]}
          onPress={() => onModeChange('asap')}>
          <BoltIcon color={mode === 'asap' ? $variables.primary : $variables.textMuted} />
          <Text
            style={[
              checkoutStyles.scheduleModeTabText,
              mode === 'asap' && checkoutStyles.scheduleModeTabTextActive,
            ]}>
            Instant (2-4 hrs)
          </Text>
        </Pressable>

        {/* Schedule */}
        <Pressable
          style={[
            checkoutStyles.scheduleModeTab,
            mode === 'scheduled' && checkoutStyles.scheduleModeTabActive,
          ]}
          onPress={() => {
            onModeChange('scheduled');
            onOpenSheet();
          }}>
          <CalendarIcon color={mode === 'scheduled' ? $variables.primary : $variables.textMuted} />
          <Text
            style={[
              checkoutStyles.scheduleModeTabText,
              mode === 'scheduled' && checkoutStyles.scheduleModeTabTextActive,
            ]}>
            Schedule Slot
          </Text>
        </Pressable>
      </View>

      {/* Content depending on selected mode */}
      {mode === 'asap' ? (
        <View style={checkoutStyles.slotCardNotice}>
          <Text style={{ fontSize: 16 }}>⚡</Text>
          <Text style={checkoutStyles.slotCardNoticeText}>
            Priority dispatch! Our nearest certified technician will arrive within 2–4 hours.
          </Text>
        </View>
      ) : (
        <Pressable
          style={[styles.scheduledSelectorBox, hasScheduled && styles.scheduledSelectorBoxFilled]}
          onPress={onOpenSheet}>
          <View style={styles.scheduledLeft}>
            <ClockIcon />
            <Text
              style={[styles.scheduledLabel, hasScheduled && styles.scheduledLabelFilled]}
              numberOfLines={1}>
              {scheduledLabel}
            </Text>
          </View>
          <Text style={styles.changeSlotBtn}>
            {hasScheduled ? 'Change' : 'Select'}
          </Text>
        </Pressable>
      )}
    </View>
  );
});

// ─── ScheduleSheet (Pure Modal) ───────────────────────────────────────────────
interface ScheduleSheetProps {
  visible: boolean;
  selectedDate: Date | null;
  selectedTime: string | null;
  onConfirm: (date: Date, time: string) => void;
  onClose: () => void;
}

export const ScheduleSheet = memo(function ScheduleSheet({
  visible,
  selectedDate,
  selectedTime,
  onConfirm,
  onClose,
}: ScheduleSheetProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const [localDate, setLocalDate] = useState<Date | null>(selectedDate);
  const [localTime, setLocalTime] = useState<string | null>(selectedTime);
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setLocalDate(selectedDate);
      setLocalTime(selectedTime);
    }
  }
  const days = buildNextDays(14);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          damping: 24,
          stiffness: 260,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(SHEET_HEIGHT);
      backdropAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SHEET_HEIGHT,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  const handleConfirm = useCallback(() => {
    if (localDate && localTime) {
      onConfirm(localDate, localTime);
      handleClose();
    }
  }, [localDate, localTime, onConfirm, handleClose]);

  const canConfirm = localDate !== null && localTime !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View style={[checkoutStyles.modalBackdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          checkoutStyles.modalContainer,
          { height: SHEET_HEIGHT, paddingBottom: insets.bottom + 16 },
          { transform: [{ translateY: slideAnim }] },
        ]}>
        <View style={checkoutStyles.modalDragHandleWrap}>
          <View style={checkoutStyles.modalDragHandle} />
        </View>

        <View style={checkoutStyles.modalHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <CalendarIcon color={$variables.primary} />
            <Text style={checkoutStyles.modalHeaderTitle}>Select Service Slot</Text>
          </View>
          <Pressable style={checkoutStyles.modalCloseBtn} onPress={handleClose} hitSlop={8}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: $variables.textSecondary }}>✕</Text>
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Date Picker Header */}
          <Text style={styles.sectionHeaderTitle}>Select Preferred Date</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
            keyboardShouldPersistTaps="handled">
            {days.map((day, idx) => {
              const isSelected = localDate?.toDateString() === day.toDateString();
              const isToday = idx === 0;

              return (
                <Pressable
                  key={day.toISOString()}
                  style={[styles.dayChip, isSelected && styles.dayChipActive]}
                  onPress={() => setLocalDate(day)}>
                  <Text style={[styles.dayName, isSelected && styles.dayNameActive]}>
                    {isToday ? 'Today' : DAYS_SHORT[day.getDay()]}
                  </Text>
                  <Text style={[styles.dayNum, isSelected && styles.dayNumActive]}>
                    {day.getDate()}
                  </Text>
                  <Text style={[styles.dayMonth, isSelected && styles.dayMonthActive]}>
                    {MONTHS_SHORT[day.getMonth()]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {localDate && (
            <Text style={styles.monthHeaderLabel}>
              {MONTHS_FULL[localDate.getMonth()]} {localDate.getFullYear()}
            </Text>
          )}

          {/* Time Slots */}
          <Text style={[styles.sectionHeaderTitle, { marginTop: 16 }]}>Select Time of Arrival</Text>
          <TimeSlotGroup label="Morning (8 AM - 12 PM)" slots={MORNING_SLOTS} selected={localTime} onSelect={setLocalTime} />
          <TimeSlotGroup label="Afternoon (12 PM - 4 PM)" slots={AFTERNOON_SLOTS} selected={localTime} onSelect={setLocalTime} />
          <TimeSlotGroup label="Evening (4 PM - 8 PM)" slots={EVENING_SLOTS} selected={localTime} onSelect={setLocalTime} />
        </ScrollView>

        <View style={styles.sheetFooter}>
          <Pressable
            style={[styles.sheetConfirmBtn, !canConfirm && styles.sheetConfirmBtnDisabled]}
            onPress={canConfirm ? handleConfirm : undefined}
            disabled={!canConfirm}>
            <Text style={styles.sheetConfirmBtnText}>
              {canConfirm
                ? `Confirm Slot · ${DAYS_SHORT[localDate!.getDay()]}, ${localDate!.getDate()} ${MONTHS_SHORT[localDate!.getMonth()]} (${localTime})`
                : 'Select date & time to confirm'}
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  cardHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
    marginBottom: 12,
  },
  scheduledSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: $variables.radiusMd,
    borderWidth: 1.5,
    borderColor: $variables.border,
    backgroundColor: $variables.surface,
  },
  scheduledSelectorBoxFilled: {
    borderColor: $variables.primaryBorder,
    backgroundColor: $variables.primaryLight,
  },
  scheduledLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  scheduledLabel: {
    fontSize: 13,
    color: $variables.textMuted,
    fontWeight: '500',
  },
  scheduledLabelFilled: {
    color: $variables.primary,
    fontWeight: '700',
  },
  changeSlotBtn: {
    fontSize: 12,
    fontWeight: '800',
    color: $variables.primary,
    marginLeft: 8,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  dateRow: {
    gap: 8,
    paddingBottom: 4,
  },
  dayChip: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: $variables.radiusMd,
    borderWidth: 1.5,
    borderColor: $variables.border,
    backgroundColor: $variables.white,
    minWidth: 64,
  },
  dayChipActive: {
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
  },
  dayName: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.textMuted,
    textTransform: 'uppercase',
  },
  dayNameActive: {
    color: $variables.primary,
  },
  dayNum: {
    fontSize: 18,
    fontWeight: '800',
    color: $variables.textPrimary,
    marginVertical: 1,
  },
  dayNumActive: {
    color: $variables.primary,
  },
  dayMonth: {
    fontSize: 10,
    fontWeight: '600',
    color: $variables.textMuted,
  },
  dayMonthActive: {
    color: $variables.primary,
  },
  monthHeaderLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textSecondary,
    marginTop: 8,
  },
  sheetFooter: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
  },
  sheetConfirmBtn: {
    backgroundColor: $variables.navy,
    borderRadius: $variables.radiusLg,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetConfirmBtnDisabled: {
    opacity: 0.45,
  },
  sheetConfirmBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.white,
  },
});
