import { Dimensions, Platform, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── SCSS Design Variables ───────────────────────────────────────────────────
export const $variables = {
  // Flipkart Signature Blue & Amazon Orange
  primary: '#2874F0',
  primaryDark: '#1254C2',
  primaryLight: '#EFF6FF',
  primaryBorder: '#BFDBFE',
  accent: '#FF9900', // Amazon Orange
  accentSoft: '#FFF8ED',

  // Dark & Neutral Palette
  navy: '#0F172A', // Slate 900
  dark: '#1E293B',
  white: '#FFFFFF',
  background: '#F8FAFC',
  cardBg: '#FFFFFF',
  surface: '#F1F5F9',

  // Text Colors
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',

  // Borders & Lines
  borderLight: '#F1F5F9',
  border: '#E2E8F0',
  borderMedium: '#CBD5E1',

  // Semantic Status
  success: '#059669', // Emerald
  successDark: '#047857',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  error: '#DC2626',
  errorSoft: '#FEF2F2',

  // Radii
  radiusSm: 6,
  radiusMd: 10,
  radiusLg: 14,
  radiusXl: 18,
  radiusFull: 9999,

  // Spacing
  spacingXs: 4,
  spacingSm: 8,
  spacingMd: 12,
  spacingBase: 16,
  spacingLg: 20,
  spacingXl: 24,
};

// ─── Unified SCSS Stylesheet ─────────────────────────────────────────────────
export const cartStyles = StyleSheet.create({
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

  // Deliver To Strip (Amazon style)
  deliverToStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: $variables.primaryLight,
    paddingHorizontal: $variables.spacingBase,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: $variables.primaryBorder,
  },
  deliverToLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  deliverToLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: $variables.textSecondary,
  },
  deliverToAddress: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textPrimary,
    maxWidth: 200,
  },
  deliverToChangeText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.primary,
  },

  // Savings / Guarantee Pill Strip (Flipkart style)
  guaranteeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.successSoft,
    paddingVertical: 8,
    paddingHorizontal: $variables.spacingBase,
    marginHorizontal: $variables.spacingBase,
    marginTop: $variables.spacingSm,
    marginBottom: $variables.spacingSm,
    borderRadius: $variables.radiusMd,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    gap: 8,
  },
  guaranteeStripText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.successDark,
    flex: 1,
  },

  // Base Modern Card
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

  // Header Styles
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: $variables.spacingBase,
    paddingBottom: 12,
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    borderRadius: $variables.radiusMd,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 11,
    color: $variables.textSecondary,
    fontWeight: '600',
    marginTop: 1,
  },
  headerSpacer: {
    width: 38,
  },

  // Cart Item Card (Flipkart / Amazon Style)
  itemCard: {
    marginHorizontal: $variables.spacingBase,
    backgroundColor: $variables.white,
    borderRadius: $variables.radiusLg,
    padding: $variables.spacingBase,
    borderWidth: 1,
    borderColor: $variables.border,
    marginBottom: $variables.spacingSm,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  itemTopRow: {
    flexDirection: 'row',
    gap: $variables.spacingMd,
  },
  itemImageWrap: {
    width: 76,
    height: 76,
    borderRadius: $variables.radiusMd,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    flexShrink: 0,
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 19,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  itemBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  itemWarrantyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  itemWarrantyText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.success,
  },

  // Item Bottom Action Row (Stepper + Remove)
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
  },
  itemFeatureWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemFeatureText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.successDark,
  },
  itemActionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.surface,
    borderRadius: $variables.radiusMd,
    borderWidth: 1,
    borderColor: $variables.border,
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: $variables.white,
  },
  stepperBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  stepperValue: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.textPrimary,
    paddingHorizontal: 10,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  removeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.error,
  },

  // Order Summary (Flipkart "Price Details" style)
  summaryCard: {
    marginHorizontal: $variables.spacingBase,
    backgroundColor: $variables.white,
    borderRadius: $variables.radiusLg,
    padding: $variables.spacingBase,
    borderWidth: 1,
    borderColor: $variables.border,
    marginBottom: $variables.spacingSm,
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
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: $variables.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryCountBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primary,
    backgroundColor: $variables.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: $variables.radiusSm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  summaryLabel: {
    fontSize: 13,
    color: $variables.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  summaryDiscountText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.success,
  },
  summaryFreeText: {
    fontSize: 12,
    fontWeight: '800',
    color: $variables.success,
  },
  summaryTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.border,
    marginTop: 6,
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: $variables.primary,
  },
  summarySavingsStrip: {
    backgroundColor: $variables.successSoft,
    borderWidth: 1,
    borderColor: $variables.successBorder,
    borderRadius: $variables.radiusMd,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 10,
    alignItems: 'center',
  },
  summarySavingsStripText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.successDark,
  },

  // Security Trust Section
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
    marginTop: 12,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textSecondary,
  },

  // Sticky Bottom Checkout Bar (Flipkart / Amazon style)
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
  },
  bottomPriceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textMuted,
    textTransform: 'uppercase',
  },
  bottomPriceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: $variables.textPrimary,
    letterSpacing: -0.5,
  },
  bottomCtaBtn: {
    flex: 1.3,
    backgroundColor: $variables.navy, // High contrast Amazon/Flipkart CTA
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

  // Empty Cart State
  emptyRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: $variables.surface,
    borderWidth: 1.5,
    borderColor: $variables.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  emptySub: {
    fontSize: 13,
    color: $variables.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260,
  },
  emptyExploreBtn: {
    marginTop: 8,
    backgroundColor: $variables.primary,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: $variables.radiusMd,
    ...Platform.select({
      ios: {
        shadowColor: $variables.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  emptyExploreBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: $variables.white,
  },
});
