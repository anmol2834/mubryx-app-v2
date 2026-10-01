import { StyleSheet } from 'react-native';

/**
 * SCSS-inspired design tokens for Booking & History screen
 * Inspired by Flipkart & Amazon order management UI design
 */
export const $variables = {
  // Brand & Accent Colors
  primary: '#0A84FF',
  primaryDark: '#0066CC',
  primaryLight: '#EBF5FF',
  primarySoft: '#F0F7FF',
  flipkartBlue: '#2874F0',
  amazonOrange: '#FF9900',
  amazonDark: '#232F3E',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  background: '#F3F4F6',
  surface: '#F9FAFB',
  surfaceElevated: '#FFFFFF',
  cardBg: '#FFFFFF',

  // Borders & Dividers
  borderLight: '#E5E7EB',
  borderMedium: '#D1D5DB',
  divider: '#F1F5F9',

  // Typography Colors
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  textSubtle: '#6B7280',
  textInverse: '#FFFFFF',

  // Status Colors (Amazon & Flipkart Status Badges)
  statusCompletedText: '#047857',
  statusCompletedBg: '#ECFDF5',
  statusCompletedBorder: '#A7F3D0',

  statusProgressText: '#1D4ED8',
  statusProgressBg: '#EFF6FF',
  statusProgressBorder: '#BFDBFE',

  statusPendingText: '#B45309',
  statusPendingBg: '#FFFBEB',
  statusPendingBorder: '#FDE68A',

  statusCancelledText: '#B91C1C',
  statusCancelledBg: '#FEF2F2',
  statusCancelledBorder: '#FECACA',

  // Spacings
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    screen: 16,
  },

  // Border Radii
  radius: {
    xs: 4,
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    pill: 999,
  },

  // Shadows
  shadow: {
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    modal: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 10,
    },
    chip: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 2,
      elevation: 1,
    },
  },
};

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: $variables.background,
  },
  scroll: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: $variables.spacing.md,
    gap: $variables.spacing.md,
  },

  // ─── Header ────────────────────────────────────────────────────────
  headerContainer: {
    backgroundColor: $variables.white,
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: $variables.spacing.md,
    paddingBottom: $variables.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: $variables.spacing.xs,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: $variables.textSubtle,
    fontWeight: '400',
    marginTop: 1,
  },
  headerIconBadge: {
    width: 38,
    height: 38,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D0E5FF',
  },

  // ─── Search Bar (Flipkart Style) ──────────────────────────────────
  searchContainer: {
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: $variables.spacing.sm,
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    borderRadius: $variables.radius.md,
    paddingHorizontal: $variables.spacing.md,
    height: 40,
  },
  searchInputWrapperFocused: {
    borderColor: $variables.primary,
    backgroundColor: $variables.white,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: $variables.textPrimary,
    paddingVertical: 0,
    marginLeft: $variables.spacing.sm,
  },
  searchClearBtn: {
    padding: $variables.spacing.xs,
  },

  // ─── Tabs (Segmented Flipkart/Amazon style) ────────────────────────
  tabsContainer: {
    backgroundColor: $variables.white,
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: $variables.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  tabsTrack: {
    flexDirection: 'row',
    backgroundColor: $variables.surface,
    borderRadius: $variables.radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: $variables.radius.sm,
  },
  tabItemActive: {
    backgroundColor: '#000000',
    borderRadius: $variables.radius.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textSubtle,
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeActive: {
    backgroundColor: '#334155',
  },
  tabBadgeInactive: {
    backgroundColor: $variables.borderMedium,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.white,
  },

  // ─── Filter & Sort Bar ─────────────────────────────────────────────
  filterBarContainer: {
    backgroundColor: $variables.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: $variables.spacing.xs + 2,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  filterChipsScroll: {
    paddingLeft: $variables.spacing.screen,
    paddingRight: $variables.spacing.xs,
    gap: 6,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  filterChipActive: {
    backgroundColor: $variables.primaryLight,
    borderColor: $variables.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: $variables.textSecondary,
  },
  filterChipTextActive: {
    color: $variables.primaryDark,
    fontWeight: '700',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: $variables.spacing.screen,
    marginLeft: 4,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textSecondary,
    maxWidth: 75,
  },

  // ─── Order / Booking Card (Flipkart & Amazon Style) ────────────────
  orderCard: {
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    ...$variables.shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.md,
    paddingVertical: 10,
    backgroundColor: '#FAFCFF',
    borderBottomWidth: 1,
    borderBottomColor: $variables.divider,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: $variables.radius.pill,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  bookingNumberText: {
    fontSize: 11,
    color: $variables.textMuted,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  cardBody: {
    flexDirection: 'row',
    padding: $variables.spacing.md,
    gap: $variables.spacing.md,
  },
  thumbnailWrapper: {
    width: 76,
    height: 76,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  bodyDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 20,
  },
  categoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryBadge: {
    backgroundColor: $variables.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: $variables.radius.xs,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  scheduleText: {
    fontSize: 11,
    color: $variables.textSubtle,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  totalAmountText: {
    fontSize: 16,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  paidBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: $variables.radius.xs,
  },
  paidBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  cardMetaInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.md,
    paddingVertical: 8,
    backgroundColor: $variables.surface,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  metaTechRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  metaTechText: {
    fontSize: 11,
    color: $variables.textSecondary,
    fontWeight: '500',
  },
  metaRatingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: $variables.white,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: $variables.radius.xs,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  metaRatingText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.textPrimary,
  },

  // ─── Card Actions (Amazon/Flipkart Action Bar) ─────────────────────
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: $variables.spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
    backgroundColor: $variables.white,
    gap: $variables.spacing.sm,
  },
  btnActionSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: $variables.radius.sm,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    backgroundColor: $variables.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActionSecondaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textSecondary,
  },
  btnActionPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: $variables.radius.sm,
    backgroundColor: $variables.primaryDark,
    justifyContent: 'center',
  },
  btnActionPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.white,
  },
  btnActionDanger: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: $variables.radius.sm,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActionDangerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },

  // ─── Pure React Native Modal (Bottom Sheet Slide-up) ───────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContentContainer: {
    backgroundColor: $variables.white,
    borderTopLeftRadius: $variables.radius.xl,
    borderTopRightRadius: $variables.radius.xl,
    maxHeight: '90%',
    ...$variables.shadow.modal,
  },
  modalHandlePill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: $variables.borderMedium,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: $variables.spacing.md,
  },

  // ─── Modal Tracking Stepper (Flipkart / Amazon Stepper) ────────────
  stepperContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: $variables.radius.md,
    padding: $variables.spacing.md,
    marginBottom: $variables.spacing.md,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  stepperTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textPrimary,
    marginBottom: $variables.spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    position: 'relative',
    paddingBottom: 14,
  },
  stepLine: {
    position: 'absolute',
    left: 9,
    top: 20,
    bottom: 0,
    width: 2,
    backgroundColor: $variables.borderLight,
  },
  stepLineActive: {
    backgroundColor: '#059669',
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: $variables.surface,
    borderWidth: 2,
    borderColor: $variables.borderMedium,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  stepDotDone: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  stepDotCurrent: {
    backgroundColor: $variables.primaryDark,
    borderColor: $variables.primaryLight,
  },
  stepContent: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  stepLabelDone: {
    color: $variables.textPrimary,
  },
  stepLabelCurrent: {
    color: $variables.primaryDark,
    fontWeight: '700',
  },
  stepTime: {
    fontSize: 11,
    color: $variables.textMuted,
    marginTop: 1,
  },

  // ─── Modal Bill & Address Details ──────────────────────────────────
  modalSection: {
    marginBottom: $variables.spacing.md,
    backgroundColor: $variables.white,
    borderRadius: $variables.radius.md,
    padding: $variables.spacing.md,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
    marginBottom: 10,
  },
  modalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  modalDetailTextWrap: {
    flex: 1,
  },
  modalDetailLabel: {
    fontSize: 11,
    color: $variables.textMuted,
    fontWeight: '500',
  },
  modalDetailValue: {
    fontSize: 13,
    color: $variables.textPrimary,
    fontWeight: '600',
    marginTop: 1,
  },
  modalBillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  modalBillLabel: {
    fontSize: 13,
    color: $variables.textSecondary,
  },
  modalBillValue: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  modalBillTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  modalBillTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  modalBillTotalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: $variables.primaryDark,
  },
  modalFooterActions: {
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: $variables.spacing.md,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
    backgroundColor: $variables.white,
    flexDirection: 'row',
    gap: $variables.spacing.sm,
  },

  // ─── Shimmer Skeleton ──────────────────────────────────────────────
  skeletonCard: {
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: $variables.spacing.md,
    gap: 10,
  },
  skeletonBox: {
    backgroundColor: '#E2E8F0',
    borderRadius: $variables.radius.sm,
  },

  // ─── Empty & Error States ──────────────────────────────────────────
  stateContainer: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: $variables.spacing.xl,
    gap: $variables.spacing.sm,
  },
  stateIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: $variables.spacing.sm,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: $variables.textPrimary,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 13,
    color: $variables.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
  stateBtnPrimary: {
    marginTop: $variables.spacing.sm,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.primaryDark,
  },
  stateBtnPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },
});
