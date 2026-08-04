import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { type SavedAddress } from '../constants';

const LABEL_ICONS: Record<SavedAddress['label'], string> = {
  Home: '🏠',
  Office: '🏢',
  Other: '📍',
};

function PlusIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={Brand.primary} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

function EditIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke={Brand.textMuted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke={Brand.textMuted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

interface Props {
  addresses: SavedAddress[];
  onAdd: () => void;
  onEdit: (id: string) => void;
}

export const AddressesSection = memo(function AddressesSection({ addresses, onAdd, onEdit }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Saved Addresses</Text>
        <Pressable style={styles.addBtn} onPress={onAdd} hitSlop={8}>
          <PlusIcon />
          <Text style={styles.addBtnText}>Add New</Text>
        </Pressable>
      </View>

      {addresses.length === 0 ? (
        <Pressable style={styles.emptyCard} onPress={onAdd}>
          <Text style={styles.emptyIcon}>🗺️</Text>
          <Text style={styles.emptyTitle}>No saved addresses</Text>
          <Text style={styles.emptySubtitle}>Add your home or office for faster booking</Text>
        </Pressable>
      ) : (
        <View style={styles.list}>
          {addresses.map((addr) => (
            <View key={addr.id} style={styles.card}>
              <View style={styles.cardLeft}>
                <Text style={styles.labelIcon}>{LABEL_ICONS[addr.label]}</Text>
                <View style={styles.cardTexts}>
                  <View style={styles.labelRow}>
                    <Text style={styles.label}>{addr.label}</Text>
                    {addr.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultText}>Default</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.address} numberOfLines={2}>{addr.address}</Text>
                </View>
              </View>
              <Pressable style={styles.editBtn} onPress={() => onEdit(addr.id)} hitSlop={8}>
                <EditIcon />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Brand.white,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.base,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Brand.textPrimary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addBtnText: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  labelIcon: { fontSize: 22, marginTop: 2 },
  cardTexts: { flex: 1, gap: 4 },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    fontWeight: '600',
  },
  defaultBadge: {
    backgroundColor: Brand.primarySoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  defaultText: {
    fontSize: 10,
    fontWeight: '700',
    color: Brand.primary,
    letterSpacing: 0.3,
  },
  address: {
    ...Typography.small,
    color: Brand.textSecondary,
    lineHeight: 18,
  },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    marginHorizontal: Spacing.screen,
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Brand.borderLight,
    borderStyle: 'dashed',
    gap: 6,
  },
  emptyIcon: { fontSize: 32 },
  emptyTitle: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    fontWeight: '600',
  },
  emptySubtitle: {
    ...Typography.small,
    color: Brand.textMuted,
    textAlign: 'center',
  },
});
