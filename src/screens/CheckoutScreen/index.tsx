import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  BookingFlowModal,
  useBookingFlow,
} from '@/features/booking-flow';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { useCartMutations } from '@/hooks/mutations/useCartMutations';
import { useAddressMutations } from '@/hooks/mutations/useAddressMutations';
import { SavedAddress } from '@/types/address';

import {
  SavedAddressSelectorSheet,
  type AddressSelectorHandle,
} from '@/components/address/SavedAddressSelectorSheet';
import {
  AddressEditModal,
  type AddressEditModalHandle,
} from '@/screens/Profile/components/AddressEditModal';

import { AddressCard } from './components/AddressCard';
import { BookingNotes } from './components/BookingNotes';
import { BottomBookingBar } from './components/BottomBookingBar';
import { CheckoutHeader } from './components/CheckoutHeader';
import { OffersCoupons } from './components/OffersCoupons';
import { PaymentMethods } from './components/PaymentMethods';
import { ScheduleCard, ScheduleSheet } from './components/ScheduleSelector';
import { ServiceList } from './components/ServiceList';
import { PriceBreakdownModal } from './components/PriceBreakdownModal';
import { useCheckout } from './hooks/useCheckout';
import { $variables, checkoutStyles } from './checkout.styles';

function ShieldCheckIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={$variables.successDark}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const checkout = useCheckout();
  const { data: cart } = useCartQuery();
  const { removeItem } = useCartMutations();
  const { createAddress, setDefaultAddress } = useAddressMutations();

  const [sheetVisible, setSheetVisible] = useState(false);
  const [priceBreakdownVisible, setPriceBreakdownVisible] = useState(false);
  const bookingFlow = useBookingFlow();

  const addressSelectorRef = useRef<AddressSelectorHandle>(null);
  const addressEditRef = useRef<AddressEditModalHandle>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  // Automatically open Edit Address modal on mount if no address exists
  useEffect(() => {
    if (!checkout.addressesLoading && (!checkout.addresses || checkout.addresses.length === 0)) {
      const timer = setTimeout(() => {
        addressEditRef.current?.present();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [checkout.addressesLoading, checkout.addresses]);

  const handleOpenAddressSelector = useCallback(() => {
    addressSelectorRef.current?.present();
  }, []);

  const handleOpenAddNewAddress = useCallback(() => {
    addressSelectorRef.current?.dismiss();
    setTimeout(() => {
      addressEditRef.current?.present();
    }, 150);
  }, []);

  const handleSelectAddress = useCallback(
    (addr: SavedAddress) => {
      checkout.selectAddress(addr);
      addressSelectorRef.current?.dismiss();
    },
    [checkout]
  );

  const handleSaveNewAddress = useCallback(
    (newAddr: any) => {
      addressEditRef.current?.dismiss();
      createAddress.mutate(
        {
          label: newAddr.label || 'Home',
          completeAddress: newAddr.completeAddress || newAddr.address,
          postalCode: newAddr.postalCode,
          city: newAddr.city,
          state: newAddr.state,
          latitude: newAddr.latitude,
          longitude: newAddr.longitude,
          landmark: newAddr.landmark,
          isDefault: newAddr.isDefault,
        },
        {
          onSuccess: (saved) => {
            if (saved) checkout.selectAddress(saved);
          },
        }
      );
    },
    [createAddress, checkout]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/cart');
  }, [router]);

  const handleBrowse = useCallback(() => {
    router.replace('/');
  }, [router]);

  const handleConfirmBooking = useCallback(async () => {
    // 0. Prevent duplicate in-flight submissions
    if (bookingFlow.activeSheet === 'finding') {
      return;
    }

    // 1. Validate address
    if (!checkout.address) {
      addressEditRef.current?.present();
      return;
    }

    // 1b. Validate serviceability
    if (checkout.address.isServiceable === false || checkout.address.serviceabilityStatus === 'UNAVAILABLE') {
      Alert.alert(
        'Address Outside Service Area',
        checkout.address.serviceabilityWarning ||
          'The selected delivery address is outside our current service area. Please select or add an address within our serviceable coverage to proceed.',
        [
          { text: 'Change Address', onPress: handleOpenAddressSelector },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
      return;
    }

    // 2. Validate cart
    if (!cart?.items || cart.items.length === 0) {
      Alert.alert('Cart Empty', 'Please add services to your cart before booking.');
      return;
    }

    // 3. Validate schedule
    if (checkout.scheduleMode === 'scheduled' && !checkout.selectedDate) {
      Alert.alert('Select Time', 'Please choose a date and time for your scheduled booking.');
      return;
    }

    // 4. Build fresh idempotency key per checkout attempt
    const idempotencyKey = `mbx-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    idempotencyKeyRef.current = idempotencyKey;

    // 5. Build scheduledAt ISO string if scheduled
    let scheduledAt: string | null = null;
    if (checkout.scheduleMode === 'scheduled' && checkout.selectedDate && checkout.selectedTime) {
      try {
        const [timePart, meridiem] = checkout.selectedTime.split(' ');
        const [hourStr, minuteStr] = timePart.split(':');
        let hour = parseInt(hourStr, 10);
        const minute = parseInt(minuteStr, 10);
        if (meridiem === 'PM' && hour !== 12) hour += 12;
        if (meridiem === 'AM' && hour === 12) hour = 0;
        const d = new Date(checkout.selectedDate);
        d.setHours(hour, minute, 0, 0);
        scheduledAt = d.toISOString();
      } catch {
        scheduledAt = null;
      }
    }

    // 6. Build notes
    const chipNotes = Array.from(checkout.activeChips).join(', ');
    const notes = [chipNotes, checkout.noteText].filter(Boolean).join('. ');

    try {
      bookingFlow.confirmBooking({
        addressId: checkout.address.id,
        bookingType: checkout.scheduleMode === 'asap' ? 'ASAP' : 'SCHEDULED',
        scheduledAt,
        paymentMethod: 'CASH_ON_SERVICE',
        notes,
        couponCode: checkout.couponInput?.trim() || undefined,
        idempotencyKey,
        displayAddress: checkout.address.completeAddress ?? checkout.address.label,
        displayScheduledDate: checkout.selectedDate
          ? checkout.selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
          : null,
        displayScheduledTime: checkout.selectedTime,
      });
    } catch (err: any) {
      console.error('[CheckoutScreen] confirmBooking error:', err);
    }
  }, [bookingFlow, checkout, cart]);

  const handleTrackService = useCallback(
    (bookingId?: string) => {
      idempotencyKeyRef.current = null;
      const targetId =
        bookingId ||
        bookingFlow.bookingResult?.bookingId ||
        (bookingFlow.bookingResult as any)?.id;
      bookingFlow.closeAssignedSheet();
      if (targetId) {
        router.replace({
          pathname: '/',
          params: { tab: 'track', bookingId: targetId },
        });
      } else {
        router.replace({
          pathname: '/',
          params: { tab: 'track' },
        });
      }
    },
    [bookingFlow, router]
  );

  const handleBackHome = useCallback(() => {
    idempotencyKeyRef.current = null;
    bookingFlow.closeAssignedSheet();
    router.replace('/');
  }, [bookingFlow, router]);

  const handleDateTimeConfirm = useCallback(
    (date: Date, time: string) => {
      checkout.setSelectedDate(date);
      checkout.setSelectedTime(time);
    },
    [checkout]
  );

  const BOTTOM_BAR_HEIGHT = 120 + insets.bottom;

  return (
    <View style={checkoutStyles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={$variables.white} translucent={false} />

      {/* Screen Header */}
      <CheckoutHeader onBack={handleBack} />

      <ScrollView
        style={checkoutStyles.scroll}
        contentContainerStyle={[
          checkoutStyles.scrollContent,
          { paddingBottom: BOTTOM_BAR_HEIGHT },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* Amazon/Flipkart Trust Reassurance Banner */}
        <View style={checkoutStyles.secureBanner}>
          <ShieldCheckIcon />
          <Text style={checkoutStyles.secureBannerText}>
            Safe & Certified Service • 30-Day Guarantee • Pay After Work
          </Text>
        </View>

        {/* 1. Address Section */}
        <View style={checkoutStyles.sectionHeader}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>1</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Delivery Address</Text>
          </View>
        </View>
        <AddressCard
          address={checkout.address}
          onChangeAddress={handleOpenAddressSelector}
        />

        {/* 2. Order Services Section */}
        <View style={[checkoutStyles.sectionHeader, { marginTop: 14 }]}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>2</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Order Summary</Text>
          </View>
        </View>
        <ServiceList
          items={checkout.items}
          onRemove={(id) => removeItem.mutate({ itemId: id, expectedVersion: cart?.version })}
          onBrowse={handleBrowse}
        />

        {/* 3. Schedule Slot Section */}
        <View style={[checkoutStyles.sectionHeader, { marginTop: 14 }]}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>3</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Service Slot</Text>
          </View>
        </View>
        <ScheduleCard
          mode={checkout.scheduleMode}
          selectedDate={checkout.selectedDate}
          selectedTime={checkout.selectedTime}
          onModeChange={checkout.setScheduleMode}
          onOpenSheet={() => setSheetVisible(true)}
        />

        {/* 4. Offers & Coupons Section */}
        <View style={[checkoutStyles.sectionHeader, { marginTop: 14 }]}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>4</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Coupons & Offers</Text>
          </View>
        </View>
        <OffersCoupons
          couponInput={checkout.couponInput}
          couponApplied={checkout.couponApplied}
          couponDiscount={checkout.couponDiscount}
          couponError={checkout.couponError}
          couponLoading={checkout.couponLoading}
          onCouponChange={checkout.setCouponInput}
          onApply={checkout.applyCoupon}
          onRemove={checkout.removeCoupon}
        />

        {/* 5. Booking Instructions */}
        <View style={[checkoutStyles.sectionHeader, { marginTop: 14 }]}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>5</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Instructions</Text>
          </View>
        </View>
        <BookingNotes
          noteText={checkout.noteText}
          activeChips={checkout.activeChips}
          onNoteChange={checkout.handleNoteChange}
          onToggleChip={checkout.toggleChip}
          maxChars={200}
        />

        {/* 6. Payment Selection */}
        <View style={[checkoutStyles.sectionHeader, { marginTop: 14 }]}>
          <View style={checkoutStyles.sectionTitleRow}>
            <View style={checkoutStyles.sectionStepBadge}>
              <Text style={checkoutStyles.sectionStepText}>6</Text>
            </View>
            <Text style={checkoutStyles.sectionTitle}>Payment Option</Text>
          </View>
        </View>
        <PaymentMethods
          selected={checkout.paymentMethod}
          onSelect={checkout.setPaymentMethod}
        />

        {/* In-Page Flipkart Bill Details Summary Card */}
        {checkout.items.length > 0 && (
          <View style={[checkoutStyles.card, { marginTop: 14 }]}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: $variables.textPrimary, marginBottom: 8 }}>
              Bill Summary
            </Text>
            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>Item Total ({checkout.itemCount} items)</Text>
              <Text style={checkoutStyles.billValue}>₹{checkout.subtotal}</Text>
            </View>
            {checkout.discount > 0 && (
              <View style={checkoutStyles.billRow}>
                <Text style={[checkoutStyles.billLabel, { color: $variables.success }]}>
                  Coupon Savings
                </Text>
                <Text style={[checkoutStyles.billValue, checkoutStyles.billSavingsText]}>
                  -₹{checkout.discount}
                </Text>
              </View>
            )}
            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>GST & Service Tax (18%)</Text>
              <Text style={checkoutStyles.billValue}>₹{checkout.gst}</Text>
            </View>
            <View style={checkoutStyles.billRow}>
              <Text style={checkoutStyles.billLabel}>Visiting & Inspection Fee</Text>
              <Text style={[checkoutStyles.billValue, { color: $variables.success }]}>FREE</Text>
            </View>
            <View style={checkoutStyles.billTotalRow}>
              <Text style={checkoutStyles.billTotalLabel}>Total Amount</Text>
              <Text style={checkoutStyles.billTotalValue}>₹{checkout.grandTotal}</Text>
            </View>
            {checkout.discount > 0 && (
              <View style={checkoutStyles.billSavingsStrip}>
                <Text style={checkoutStyles.billSavingsStripText}>
                  🎉 You saved ₹{checkout.discount} with applied offer!
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      <BottomBookingBar
        grandTotal={checkout.grandTotal}
        itemCount={checkout.itemCount}
        couponDiscount={checkout.couponDiscount}
        isAddressServiceable={checkout.address?.isServiceable !== false && checkout.address?.serviceabilityStatus !== 'UNAVAILABLE'}
        onConfirm={handleConfirmBooking}
        onOpenBreakdown={() => setPriceBreakdownVisible(true)}
      />

      {/* Price Breakdown Modal */}
      <PriceBreakdownModal
        visible={priceBreakdownVisible}
        onClose={() => setPriceBreakdownVisible(false)}
        items={checkout.items}
        subtotal={checkout.subtotal}
        gst={checkout.gst}
        discount={checkout.couponDiscount}
        grandTotal={checkout.grandTotal}
      />

      {/* Unified Rock-Solid Booking Flow Modal (Single dialog eliminates Android Release APK blank screen) */}
      <BookingFlowModal
        visible={bookingFlow.activeSheet !== 'none'}
        activeSheet={bookingFlow.activeSheet === 'assigned' ? 'assigned' : 'finding'}
        matchingSteps={bookingFlow.matchingSteps}
        matchingProgress={bookingFlow.matchingProgress}
        matchingMetrics={bookingFlow.matchingMetrics}
        isCancelling={bookingFlow.isCancelling}
        hasError={bookingFlow.hasError}
        errorMessage={bookingFlow.errorMessage}
        result={bookingFlow.bookingResult}
        onCancel={bookingFlow.cancelFlow}
        onRetry={bookingFlow.retryFlow}
        onTrack={handleTrackService}
        onBackHome={handleBackHome}
      />

      {/* Schedule Modal Sheet */}
      <ScheduleSheet
        visible={sheetVisible}
        selectedDate={checkout.selectedDate}
        selectedTime={checkout.selectedTime}
        onConfirm={handleDateTimeConfirm}
        onClose={() => setSheetVisible(false)}
      />

      {/* Saved Address Selector Sheet */}
      <SavedAddressSelectorSheet
        ref={addressSelectorRef}
        addresses={checkout.addresses}
        selectedAddressId={checkout.address?.id || null}
        onSelectAddress={handleSelectAddress}
        onSetDefaultAddress={(id) => setDefaultAddress.mutate(id)}
        onAddNewAddress={handleOpenAddNewAddress}
        onClose={() => {}}
      />

      {/* Add / Edit Address Modal */}
      <AddressEditModal
        ref={addressEditRef}
        address={{ id: 'new', label: 'Home', completeAddress: '', address: '', isDefault: false }}
        onSave={handleSaveNewAddress}
        onClose={() => {}}
      />
    </View>
  );
}
