import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NOTE_CHIPS, type NoteChip } from '@/screens/CheckoutScreen/hooks/useCheckout';
import { $variables, checkoutStyles } from '../../checkout.styles';

interface BookingNotesProps {
  noteText: string;
  activeChips: Set<NoteChip>;
  onNoteChange: (text: string) => void;
  onToggleChip: (chip: NoteChip) => void;
  maxChars: number;
}

export const BookingNotes = memo(function BookingNotes({
  noteText,
  activeChips,
  onNoteChange,
  onToggleChip,
  maxChars,
}: BookingNotesProps) {
  const handleToggle = useCallback(
    (chip: NoteChip) => onToggleChip(chip),
    [onToggleChip]
  );

  return (
    <View style={checkoutStyles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Instructions for Technician</Text>
        <View style={styles.optionalBadge}>
          <Text style={styles.optionalText}>Optional</Text>
        </View>
      </View>

      {/* Quick Chips */}
      <View style={styles.chipsWrap}>
        {NOTE_CHIPS.map((chip) => {
          const active = activeChips.has(chip);
          return (
            <Pressable
              key={chip}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => handleToggle(chip)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {active ? '✓ ' : '+ '}
                {chip}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Text Area */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Any special instruction or landmark details..."
          placeholderTextColor={$variables.textMuted}
          value={noteText}
          onChangeText={onNoteChange}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          maxLength={maxChars}
          returnKeyType="done"
          blurOnSubmit
        />
        <Text style={styles.charCount}>
          {noteText.length}/{maxChars}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  heading: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  optionalBadge: {
    backgroundColor: $variables.surface,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  optionalText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.textMuted,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: $variables.border,
    backgroundColor: $variables.surface,
  },
  chipActive: {
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  chipTextActive: {
    color: $variables.primary,
    fontWeight: '700',
  },
  inputWrap: {
    borderWidth: 1.5,
    borderColor: $variables.border,
    borderRadius: $variables.radiusMd,
    backgroundColor: $variables.surface,
    padding: 10,
  },
  input: {
    fontSize: 13,
    color: $variables.textPrimary,
    minHeight: 60,
    padding: 0,
  },
  charCount: {
    fontSize: 10,
    fontWeight: '600',
    color: $variables.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
});
