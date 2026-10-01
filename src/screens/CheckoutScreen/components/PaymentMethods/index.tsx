import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';
import type { PaymentMethod } from '@/screens/CheckoutScreen/hooks/useCheckout';
import { $variables, checkoutStyles } from '../../checkout.styles';

// ─── Icons ────────────────────────────────────────────────────────────────────

function CashIcon({ active }: { active: boolean }) {
  const color = active ? $variables.primary : $variables.textMuted;
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="5" width="20" height="14" rx="3" stroke={color} strokeWidth={2} />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function UpiIcon({ active, disabled }: { active: boolean; disabled?: boolean }) {
  const color = disabled ? $variables.textMuted : active ? $variables.primary : $variables.textSecondary;
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2L2 7l10 5 10-5-10-5z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M2 17l10 5 10-5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M2 12l10 5 10-5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CardIcon({ active, disabled }: { active: boolean; disabled?: boolean }) {
  const color = disabled ? $variables.textMuted : active ? $variables.primary : $variables.textSecondary;
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} strokeWidth={2} />
      <Path d="M2 10h20" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function RadioSelected() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={$variables.primary} strokeWidth={2.5} />
      <Circle cx="12" cy="12" r="5" fill={$variables.primary} />
    </Svg>
  );
}

function RadioEmpty({ disabled }: { disabled?: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={disabled ? $variables.borderLight : $variables.borderMedium} strokeWidth={2} />
    </Svg>
  );
}

interface PaymentOption {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  isAvailable: boolean;
  icon: (active: boolean) => React.ReactNode;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'cash',
    title: 'Pay after Service (Cash / UPI)',
    subtitle: 'Zero risk · Pay only after service satisfaction',
    badge: 'RECOMMENDED',
    badgeColor: $variables.successDark,
    isAvailable: true,
    icon: (a) => <CashIcon active={a} />,
  },
  {
    id: 'upi',
    title: 'Instant Online UPI',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM',
    badge: 'COMING SOON',
    isAvailable: false,
    icon: (a) => <UpiIcon active={a} disabled={true} />,
  },
  {
    id: 'credit_card',
    title: 'Credit / Debit Cards',
    subtitle: 'Visa, MasterCard, Rupay & Net Banking',
    badge: 'COMING SOON',
    isAvailable: false,
    icon: (a) => <CardIcon active={a} disabled={true} />,
  },
];

interface PaymentMethodsProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

export const PaymentMethods = memo(function PaymentMethods({
  selected,
  onSelect,
}: PaymentMethodsProps) {
  const handleSelect = useCallback(
    (opt: PaymentOption) => {
      if (opt.isAvailable) {
        onSelect(opt.id);
      }
    },
    [onSelect]
  );

  return (
    <View style={checkoutStyles.card}>
      <Text style={styles.heading}>Payment Method</Text>

      {PAYMENT_OPTIONS.map((opt) => {
        const active = selected === opt.id && opt.isAvailable;
        const disabled = !opt.isAvailable;

        return (
          <Pressable
            key={opt.id}
            style={[
              checkoutStyles.paymentOptionRow,
              active && checkoutStyles.paymentOptionActive,
              disabled && checkoutStyles.paymentOptionDisabled,
            ]}
            disabled={disabled}
            onPress={() => handleSelect(opt)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active, disabled }}>
            <View style={checkoutStyles.paymentOptionLeft}>
              <View
                style={[
                  checkoutStyles.paymentIconWrap,
                  active && checkoutStyles.paymentIconWrapActive,
                ]}>
                {opt.icon(active)}
              </View>
              <View style={checkoutStyles.paymentTexts}>
                <View style={checkoutStyles.paymentTitleRow}>
                  <Text
                    style={[
                      checkoutStyles.paymentTitle,
                      active && checkoutStyles.paymentTitleActive,
                      disabled && { color: $variables.textMuted },
                    ]}>
                    {opt.title}
                  </Text>
                  {opt.badge && (
                    <View
                      style={[
                        checkoutStyles.paymentBadge,
                        opt.isAvailable
                          ? checkoutStyles.paymentBadgeAvailable
                          : checkoutStyles.paymentBadgeDisabled,
                      ]}>
                      <Text
                        style={[
                          checkoutStyles.paymentBadgeText,
                          {
                            color: opt.isAvailable
                              ? $variables.successDark
                              : $variables.textMuted,
                          },
                        ]}>
                        {opt.badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={checkoutStyles.paymentSubtitle}>{opt.subtitle}</Text>
              </View>
            </View>

            {active ? <RadioSelected /> : <RadioEmpty disabled={disabled} />}
          </Pressable>
        );
      })}

      {/* Safety Reassurance Notice */}
      <View style={styles.safetyBox}>
        <Text style={{ fontSize: 13 }}>🛡️</Text>
        <Text style={styles.safetyText}>
          Antigravity Buyer Protection: No advance payment required. Inspect the service first, then pay technician easily.
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  heading: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
    marginBottom: 12,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: $variables.successSoft,
    padding: 10,
    borderRadius: $variables.radiusMd,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    marginTop: 4,
  },
  safetyText: {
    flex: 1,
    fontSize: 11,
    color: $variables.successDark,
    lineHeight: 16,
    fontWeight: '600',
  },
});
