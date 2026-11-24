import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SavedAddress } from '@/types/address';
import { $variables, checkoutStyles } from '../../checkout.styles';

function PinIcon({ color = $variables.primary }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="9" r="2.5" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function EditIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke={$variables.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface AddressCardProps {
  address: SavedAddress | null;
  onChangeAddress: () => void;
}

export const AddressCard = memo(function AddressCard({
  address,
  onChangeAddress,
}: AddressCardProps) {
  if (!address) {
    return (
      <View style={[checkoutStyles.addressCard, checkoutStyles.emptyAddressCard]}>
        <PinIcon color={$variables.primary} />
        <Text style={checkoutStyles.emptyAddressTitle}>Delivery Address Required</Text>
        <Text style={checkoutStyles.emptyAddressSub}>
          Select or add the address where our technician should arrive.
        </Text>
        <Pressable
          style={({ pressed }) => [checkoutStyles.addAddressBtn, pressed && { opacity: 0.85 }]}
          onPress={onChangeAddress}>
          <Text style={checkoutStyles.addAddressBtnText}>+ Add Delivery Address</Text>
        </Pressable>
      </View>
    );
  }

  const label = address.label || 'Home';
  const fullAddress = address.completeAddress || address.address;
  const landmark = address.landmark || null;

  return (
    <View style={checkoutStyles.addressCard}>
      {/* Header row: Deliver to + Change button */}
      <View style={checkoutStyles.addressHeaderRow}>
        <View style={checkoutStyles.addressBadgeRow}>
          <View style={checkoutStyles.addressTypeBadge}>
            <PinIcon color={$variables.primary} />
            <Text style={checkoutStyles.addressTypeBadgeText}>{label}</Text>
          </View>
          {address.isDefault && (
            <View style={checkoutStyles.defaultBadge}>
              <Text style={checkoutStyles.defaultBadgeText}>DEFAULT</Text>
            </View>
          )}
          {address.isServiceable === false || address.serviceabilityStatus === 'UNAVAILABLE' ? (
            <View style={checkoutStyles.unserviceableBadge}>
              <Text style={checkoutStyles.unserviceableBadgeText}>⚠️ Outside Service Area</Text>
            </View>
          ) : address.isServiceable ? (
            <View style={checkoutStyles.serviceableBadge}>
              <Text style={checkoutStyles.serviceableBadgeText}>✓ Serviceable Area</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          style={({ pressed }) => [
            checkoutStyles.addressChangeBtn,
            pressed && { opacity: 0.75 },
          ]}
          onPress={onChangeAddress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Change address">
          <EditIcon />
          <Text style={checkoutStyles.addressChangeBtnText}>Change</Text>
        </Pressable>
      </View>

      {/* Title & Address Content */}
      <Text style={checkoutStyles.addressTitle}>Deliver to this Address</Text>
      <Text style={checkoutStyles.addressText} numberOfLines={3}>
        {fullAddress}
      </Text>
      {landmark ? (
        <Text style={checkoutStyles.addressLandmark} numberOfLines={1}>
          📍 Landmark: {landmark}
        </Text>
      ) : null}
      {(address.isServiceable === false || address.serviceabilityStatus === 'UNAVAILABLE') && (
        <View style={checkoutStyles.unserviceableNoteBox}>
          <Text style={checkoutStyles.unserviceableNoteText}>
            ⚠️ {address.serviceabilityWarning || 'Mubryx does not currently service this address.'}
          </Text>
        </View>
      )}
    </View>
  );
});
