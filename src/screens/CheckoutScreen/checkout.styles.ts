import { Dimensions, Platform, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── SCSS Design Variables ───────────────────────────────────────────────────
export const $variables = {
  // Primary Flipkart Blue & Amazon Accents
  primary: '#2874F0',
  primaryDark: '#1254C2',
  primaryLight: '#EFF6FF',
  primaryBorder: '#BFDBFE',
  accent: '#FF9900', // Amazon Orange
  accentDark: '#E68A00',
  accentSoft: '#FFF8ED',

  // Dark & Neutral Palette
  navy: '#0F172A', // Slate 900
  dark: '#1E293B', // Slate 800
  white: '#FFFFFF',
  background: '#F8FAFC', // Slate 50
  cardBg: '#FFFFFF',
  surface: '#F1F5F9',

  // Text Hierarchy
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textLight: '#CBD5E1',

  // Borders & Dividers
  borderLight: '#F1F5F9',
  border: '#E2E8F0',
  borderMedium: '#CBD5E1',

  // Semantic Statuses
  success: '#059669', // Emerald
  successDark: '#047857',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#D97706', // Amber
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  error: '#DC2626', // Red
  errorSoft: '#FEF2F2',
  errorBorder: '#FECACA',

  // Radii
  radiusSm: 6,
  radiusMd: 10,
  radiusLg: 14,
  radiusXl: 18,
  radiusXxl: 24,
  radiusFull: 9999,

  // Spacing
  spacingXs: 4,
  spacingSm: 8,
  spacingMd: 12,
  spacingBase: 16,
  spacingLg: 20,
  spacingXl: 24,
  spacingXxl: 32,
};

// ─── Unified SCSS Stylesheet ─────────────────────────────────────────────────
export const checkoutStyles = StyleSheet.create({
  // Root Screen
  root: {
    flex: 1,
    backgroundColor: $variables.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: $variables.spacingSm,
  },

  // Trust / Secure Bar (Amazon/Flipkart style)
  secureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: $variables.successSoft,
    paddingVertical: 7,
    paddingHorizontal: $variables.spacingBase,
    marginHorizontal: $variables.spacingBase,
    marginBottom: $variables.spacingMd,
    borderRadius: $variables.radiusMd,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    gap: 6,
  },
  secureBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.successDark,
    letterSpacing: -0.1,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacingBase,
    paddingBottom: $variables.spacingSm,
    paddingTop: $variables.spacingXs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionStepBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: $variables.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionStepText: {
    fontSize: 11,
    fontWeight: '800',
    color: $variables.white,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
    letterSpacing: -0.2,
    textTransform: 'uppercase',
  },
  sectionActionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.primary,
  },

  // Base Modern Card (Amazon & Flipkart card shadow & border)
  card: {
    marginHorizontal: $variables.spacingBase,
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radiusLg,
    padding: $variables.spacingBase,
    borderWidth: 1,
    borderColor: $variables.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  // Card Divider
  cardDivider: {
    height: 1,
    backgroundColor: $variables.borderLight,
    marginVertical: $variables.spacingMd,
  },

  // Address Section (Amazon "Deliver to:" style)
  addressCard: {
    marginHorizontal: $variables.spacingBase,
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radiusLg,
    padding: $variables.spacingBase,
    borderWidth: 1,
    borderColor: $variables.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  addressHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  addressBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addressTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: $variables.radiusSm,
    borderWidth: 1,
    borderColor: $variables.primaryBorder,
    gap: 4,
  },
  addressTypeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primary,
    textTransform: 'uppercase',
  },
  defaultBadge: {
    backgroundColor: $variables.surface,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: $variables.radiusSm,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  unserviceableBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: $variables.radiusSm,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  unserviceableBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
  },
  serviceableBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: $variables.radiusSm,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  serviceableBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },
  unserviceableNoteBox: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: '#FEF2F2',
    borderRadius: $variables.radiusSm,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  unserviceableNoteText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B91C1C',
    lineHeight: 16,
  },
  addressChangeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: $variables.radiusSm,
    backgroundColor: $variables.primaryLight,
    borderWidth: 1,
    borderColor: $variables.primaryBorder,
    gap: 4,
  },
  addressChangeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.primary,
  },
  addressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    color: $variables.textSecondary,
    lineHeight: 19,
    fontWeight: '400',
  },
  addressLandmark: {
    fontSize: 12,
    color: $variables.textMuted,
    marginTop: 4,
    fontWeight: '500',
  },
  emptyAddressCard: {
    borderStyle: 'dashed',
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
    padding: $variables.spacingLg,
    alignItems: 'center',
    gap: 10,
  },
  emptyAddressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  emptyAddressSub: {
    fontSize: 13,
    color: $variables.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  addAddressBtn: {
    backgroundColor: $variables.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: $variables.radiusMd,
    marginTop: 4,
  },
  addAddressBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },

  // Service List Item (Amazon order items summary style)
  serviceItemCard: {
    flexDirection: 'row',
    gap: $variables.spacingMd,
    paddingVertical: $variables.spacingMd,
  },
  serviceItemImageWrap: {
    width: 68,
    height: 68,
    borderRadius: $variables.radiusMd,
    backgroundColor: $variables.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: $variables.borderLight,
    flexShrink: 0,
  },
  serviceItemImage: {
    width: '100%',
    height: '100%',
  },
  serviceItemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  serviceItemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  serviceItemTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 19,
  },
  serviceItemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  serviceItemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  serviceItemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  serviceItemBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: $variables.textSecondary,
  },
  serviceItemWarrantyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  serviceItemWarrantyText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.success,
  },
  serviceItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  serviceItemQuantityText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textMuted,
  },
  serviceItemRemoveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  serviceItemRemoveText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.error,
  },

  // Delivery / Schedule Slot Selection
  scheduleModeRow: {
    flexDirection: 'row',
    gap: $variables.spacingSm,
    marginBottom: $variables.spacingMd,
  },
  scheduleModeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: $variables.radiusMd,
    borderWidth: 1.5,
    borderColor: $variables.border,
    backgroundColor: $variables.cardBg,
    gap: 6,
  },
  scheduleModeTabActive: {
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
  },
  scheduleModeTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  scheduleModeTabTextActive: {
    color: $variables.primary,
    fontWeight: '700',
  },
  slotCardNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.primaryLight,
    padding: 10,
    borderRadius: $variables.radiusMd,
    gap: 8,
    marginTop: 4,
  },
  slotCardNoticeText: {
    flex: 1,
    fontSize: 12,
    color: $variables.primaryDark,
    lineHeight: 16,
    fontWeight: '500',
  },

  // Offers & Coupons (Flipkart Style)
  couponWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: $variables.spacingSm,
  },
  couponInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.surface,
    borderWidth: 1.5,
    borderColor: $variables.border,
    borderRadius: $variables.radiusMd,
    paddingHorizontal: 12,
    height: 46,
  },
  couponInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: $variables.textPrimary,
    letterSpacing: 0.8,
  },
  couponApplyBtn: {
    backgroundColor: $variables.primary,
    height: 46,
    paddingHorizontal: 20,
    borderRadius: $variables.radiusMd,
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponApplyBtnDisabled: {
    backgroundColor: $variables.borderMedium,
  },
  couponApplyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },
  appliedCouponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: $variables.successSoft,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    borderRadius: $variables.radiusMd,
    padding: 12,
    marginTop: 8,
  },
  appliedCouponLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appliedCouponCode: {
    fontSize: 13,
    fontWeight: '800',
    color: $variables.successDark,
  },
  appliedCouponSaving: {
    fontSize: 11,
    color: $variables.success,
    fontWeight: '600',
  },
  appliedCouponRemove: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  appliedCouponRemoveText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.error,
  },

  // Payment Options (Amazon & Flipkart style)
  paymentOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: $variables.radiusMd,
    borderWidth: 1.5,
    borderColor: $variables.borderLight,
    marginBottom: 8,
  },
  paymentOptionActive: {
    borderColor: $variables.primary,
    backgroundColor: $variables.primaryLight,
  },
  paymentOptionDisabled: {
    opacity: 0.5,
    backgroundColor: $variables.surface,
  },
  paymentOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  paymentIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentIconWrapActive: {
    backgroundColor: $variables.white,
  },
  paymentTexts: {
    flex: 1,
    gap: 2,
  },
  paymentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  paymentTitleActive: {
    color: $variables.primary,
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  paymentBadgeAvailable: {
    backgroundColor: $variables.successSoft,
  },
  paymentBadgeDisabled: {
    backgroundColor: $variables.borderLight,
  },
  paymentBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  paymentSubtitle: {
    fontSize: 11,
    color: $variables.textMuted,
  },

  // Bill Details (Flipkart summary card)
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  billLabel: {
    fontSize: 13,
    color: $variables.textSecondary,
  },
  billValue: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  billSavingsText: {
    color: $variables.success,
    fontWeight: '700',
  },
  billTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
    marginTop: 4,
  },
  billTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  billTotalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: $variables.primary,
  },
  billSavingsStrip: {
    backgroundColor: $variables.successSoft,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    borderRadius: $variables.radiusMd,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 10,
    alignItems: 'center',
  },
  billSavingsStripText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.successDark,
  },

  // Sticky Bottom Booking Bar (Flipkart & Amazon checkout CTA)
  bottomBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: $variables.white,
    paddingTop: 12,
    paddingHorizontal: $variables.spacingBase,
    borderTopWidth: 1,
    borderTopColor: $variables.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  bottomBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: $variables.spacingBase,
  },
  bottomPriceCol: {
    flex: 1,
    justifyContent: 'center',
  },
  bottomPriceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bottomPriceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textMuted,
    textTransform: 'uppercase',
  },
  bottomPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  bottomPriceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: $variables.textPrimary,
    letterSpacing: -0.5,
  },
  bottomViewBillLink: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primary,
  },
  bottomSavingsTag: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.success,
  },
  bottomCtaBtn: {
    flex: 1.2,
    backgroundColor: $variables.navy, // Flipkart/Amazon high-contrast primary CTA
    borderRadius: $variables.radiusLg,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: $variables.navy,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  bottomCtaBtnDisabled: {
    opacity: 0.45,
    elevation: 0,
  },
  bottomCtaBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.white,
    letterSpacing: -0.2,
  },

  // Pure React Native Bottom Sheet Modal System
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  modalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SCREEN_HEIGHT * 0.88,
    backgroundColor: $variables.white,
    borderTopLeftRadius: $variables.radiusXxl,
    borderTopRightRadius: $variables.radiusXxl,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  modalDragHandleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  modalDragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: $variables.borderMedium,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacingBase,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
