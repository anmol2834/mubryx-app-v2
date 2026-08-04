import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import type { CartItem } from '@/context/CartContext';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';

// ─── Inline icons ─────────────────────────────────────────────────────────────

function ShieldIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke="#00897B" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20,6 9,17 4,12"
        stroke="#2E7D32" strokeWidth={2}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function ClockIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#00897B" strokeWidth={1.8} />
      <Polyline
        points="12,7 12,12 15,15"
        stroke="#00897B" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const ServiceCountBadge = memo(function ServiceCountBadge({ count }: { count: number }) {
  return (
    <View style={badge.pill}>
      <Text style={badge.text}>
        {count} {count === 1 ? 'service' : 'services'}
      </Text>
    </View>
  );
});

const badge = StyleSheet.create({
  pill: {
    backgroundColor: Brand.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  text: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: Brand.textSecondary,
    letterSpacing: 0.2,
  },
});

const ServiceRow = memo(function ServiceRow({
  name,
  price,
}: {
  name: string;
  price: number;
}) {
  return (
    <View style={serviceRow.row}>
      <Text style={serviceRow.name} numberOfLines={1}>{name}</Text>
      <Text style={serviceRow.price}>₹{price}</Text>
    </View>
  );
});

const serviceRow = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  name: {
    flex: 1,
    fontSize: 14,
    color: Brand.textSecondary,
    fontWeight: '400' as const,
    marginRight: Spacing.sm,
  },
  price: {
    fontSize: 14,
    color: Brand.textPrimary,
    fontWeight: '600' as const,
  },
});

const PriceRow = memo(function PriceRow({
  label,
  value,
  isFree,
  isTotal,
}: {
  label: string;
  value: number;
  isFree?: boolean;
  isTotal?: boolean;
}) {
  return (
    <View style={priceRow.row}>
      <Text style={[priceRow.label, isTotal && priceRow.totalLabel]}>{label}</Text>
      {isFree ? (
        <Text style={priceRow.freeText}>Free</Text>
      ) : (
        <Text style={[priceRow.value, isTotal && priceRow.totalValue]}>₹{value}</Text>
      )}
    </View>
  );
});

const priceRow = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  label: {
    fontSize: 14,
    color: Brand.textSecondary,
    fontWeight: '400' as const,
  },
  totalLabel: {
    fontSize: 16,
    color: Brand.textPrimary,
    fontWeight: '700' as const,
  },
  value: {
    fontSize: 14,
    color: Brand.textPrimary,
    fontWeight: '500' as const,
  },
  totalValue: {
    fontSize: 18,
    color: Brand.textPrimary,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
  },
  freeText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600' as const,
  },
});

const BenefitItem = memo(function BenefitItem({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <View style={benefit.row}>
      {icon}
      <Text style={benefit.text}>{text}</Text>
    </View>
  );
});

const benefit = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 3,
  },
  text: {
    fontSize: 13,
    color: Brand.textSecondary,
    fontWeight: '400' as const,
  },
});

// ─── Order Summary Card ───────────────────────────────────────────────────────

interface OrderSummaryCardProps {
  items: CartItem[];
  subtotal: number;
  visitFee: number;
  total: number;
}

export const OrderSummaryCard = memo(function OrderSummaryCard({
  items,
  subtotal,
  visitFee,
  total,
}: OrderSummaryCardProps) {
  return (
    <View style={styles.card}>
      {/* Header row */}
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Order Summary</Text>
        <ServiceCountBadge count={items.length} />
      </View>

      {/* Selected services list */}
      <View style={styles.servicesList}>
        {items.map((item) => (
          <ServiceRow key={item.id} name={item.name} price={item.price} />
        ))}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Price breakdown */}
      <View style={styles.priceSection}>
        <PriceRow label="Subtotal" value={subtotal} />
        <PriceRow label="Visit fee" value={visitFee} isFree={visitFee === 0} />
      </View>

      {/* Total */}
      <View style={styles.totalDivider} />
      <PriceRow label="Total" value={total} isTotal />

      {/* Benefits */}
      <View style={styles.benefitsSection}>
        <BenefitItem icon={<ShieldIcon />} text="30-day service warranty" />
        <BenefitItem icon={<CheckIcon />} text="Verified technicians" />
        <BenefitItem icon={<ClockIcon />} text="On-time service guarantee" />
      </View>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.screen,
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  heading: {
    ...Typography.h3,
    color: Brand.textPrimary,
    letterSpacing: -0.3,
  },
  servicesList: {
    gap: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Brand.borderLight,
    marginVertical: Spacing.md,
  },
  priceSection: {
    gap: 2,
  },
  totalDivider: {
    height: 1,
    backgroundColor: Brand.border,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  benefitsSection: {
    marginTop: Spacing.base,
    gap: 2,
  },
});
