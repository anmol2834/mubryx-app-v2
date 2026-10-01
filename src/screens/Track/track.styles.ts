import { StyleSheet } from 'react-native';

/**
 * SCSS-inspired design tokens and stylesheet for Track List and Track Details
 * Styled following Flipkart & Amazon order tracking standards
 */
export const $variables = {
  // Brand & Accent Colors
  primary: '#0A84FF',
  primaryDark: '#0066CC',
  primaryLight: '#EBF5FF',
  primarySoft: '#F0F7FF',
  amazonOrange: '#FF9900',
  amazonDark: '#232F3E',
  flipkartBlue: '#2874F0',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  background: '#F3F4F6',
  surface: '#F8FAFC',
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

  // Status & Stepper Colors (Flipkart/Amazon order statuses)
  statusCompleted: '#059669',
  statusCompletedBg: '#ECFDF5',
  statusCompletedBorder: '#A7F3D0',

  statusEnRoute: '#2563EB',
  statusEnRouteBg: '#EFF6FF',
  statusEnRouteBorder: '#BFDBFE',

  statusAssigned: '#0D9488',
  statusAssignedBg: '#F0FDFA',
  statusAssignedBorder: '#99F6E4',

  statusPending: '#D97706',
  statusPendingBg: '#FFFBEB',
  statusPendingBorder: '#FDE68A',

  statusCancelled: '#DC2626',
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

  // Radii
  radius: {
    xs: 4,
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
    pill: 999,
  },

  // Shadows
  shadow: {
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2,
    },
    hero: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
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

  // ─── Track List Header ──────────────────────────────────────────────
  listHeader: {
    backgroundColor: $variables.white,
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: $variables.spacing.md,
    paddingBottom: $variables.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  listHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: $variables.spacing.xs,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  listSubtitle: {
    fontSize: 12,
    color: $variables.textSubtle,
    fontWeight: '400',
    marginTop: 2,
    lineHeight: 17,
  },
  listIconBadge: {
    width: 40,
    height: 40,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D0E5FF',
  },

  // ─── Search Bar ────────────────────────────────────────────────────
  searchContainer: {
    backgroundColor: $variables.white,
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: $variables.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    borderRadius: $variables.radius.md,
    paddingHorizontal: $variables.spacing.md,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: $variables.textPrimary,
    paddingVertical: 0,
    marginLeft: $variables.spacing.sm,
  },

  // ─── Live Booking Tracking Card (Flipkart/Amazon style) ────────────
  trackCard: {
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    ...$variables.shadow.card,
  },
  trackCardHeader: {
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
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: $variables.radius.pill,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  bookingIdBadge: {
    fontSize: 11,
    color: $variables.textMuted,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  trackCardBody: {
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
  categoryRow: {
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
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  slotText: {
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
  amountText: {
    fontSize: 15,
    fontWeight: '800',
    color: $variables.textPrimary,
  },

  // ─── Mini Progress Bar on Card ──────────────────────────────────────
  miniProgressContainer: {
    paddingHorizontal: $variables.spacing.md,
    paddingVertical: 8,
    backgroundColor: '#FAFCFF',
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  miniProgressBarTrack: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 6,
  },
  miniProgressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  miniProgressLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniProgressLabel: {
    fontSize: 10,
    color: $variables.textMuted,
    fontWeight: '500',
  },
  miniProgressLabelActive: {
    color: $variables.primaryDark,
    fontWeight: '700',
  },

  // ─── Engineer Info Bar ──────────────────────────────────────────────
  engineerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.md,
    paddingVertical: 8,
    backgroundColor: $variables.surface,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  engineerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  engineerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: $variables.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  engineerAvatarText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.primaryDark,
  },
  engineerName: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  engineerRatingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  engineerRatingText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.textPrimary,
  },

  // ─── Card Actions ──────────────────────────────────────────────────
  cardActionsRow: {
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: $variables.radius.sm,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    backgroundColor: $variables.white,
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
  },
  btnActionPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.white,
  },

  // ─── Track Details Screen ───────────────────────────────────────────
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 12,
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  detailHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeaderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  detailHeaderSubtitle: {
    fontSize: 11,
    color: $variables.textMuted,
    fontWeight: '600',
    marginTop: 1,
  },

  // ─── Hero Delivery Banner (Amazon/Flipkart Arrival Card) ───────────
  heroCard: {
    margin: $variables.spacing.screen,
    backgroundColor: $variables.white,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: $variables.spacing.md,
    ...$variables.shadow.hero,
  },
  heroStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  heroArrivalHighlight: {
    fontSize: 18,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.2,
  },
  heroSubtitle: {
    fontSize: 12,
    color: $variables.textSubtle,
    fontWeight: '500',
    marginTop: 2,
  },
  heroProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  heroProductImage: {
    width: 52,
    height: 52,
    borderRadius: $variables.radius.sm,
    backgroundColor: $variables.surface,
  },
  heroProductTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  heroProductSub: {
    fontSize: 12,
    color: $variables.textMuted,
    marginTop: 2,
  },

  // ─── Timeline / Stepper (Flipkart / Amazon Stepper) ────────────────
  sectionCard: {
    marginHorizontal: $variables.spacing.screen,
    marginBottom: $variables.spacing.md,
    backgroundColor: $variables.white,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: $variables.spacing.md,
    ...$variables.shadow.card,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: $variables.textPrimary,
    marginBottom: 12,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    position: 'relative',
    paddingBottom: 18,
  },
  stepItemLast: {
    paddingBottom: 0,
  },
  timelineLine: {
    position: 'absolute',
    left: 11,
    top: 24,
    bottom: 0,
    width: 2,
    backgroundColor: $variables.borderLight,
  },
  timelineLineActive: {
    backgroundColor: $variables.statusCompleted,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: $variables.surface,
    borderWidth: 2,
    borderColor: $variables.borderMedium,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  timelineDotDone: {
    backgroundColor: $variables.statusCompleted,
    borderColor: $variables.statusCompleted,
  },
  timelineDotActive: {
    backgroundColor: $variables.primaryDark,
    borderColor: $variables.primaryLight,
  },
  stepContentWrap: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },
  stepTitleDone: {
    color: $variables.textPrimary,
  },
  stepTitleActive: {
    color: $variables.primaryDark,
    fontWeight: '700',
  },
  stepDescription: {
    fontSize: 11,
    color: $variables.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  stepTimeText: {
    fontSize: 10,
    color: $variables.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },

  // ─── Engineer Profile Card ──────────────────────────────────────────
  proCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  proAvatarLg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: $variables.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  proAvatarLgText: {
    fontSize: 18,
    fontWeight: '700',
    color: $variables.primaryDark,
  },
  proName: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  proRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  proRatingText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  proTagText: {
    fontSize: 11,
    color: $variables.textMuted,
  },
  proActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  proActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: $variables.primaryLight,
    borderWidth: 1,
    borderColor: '#D0E5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Details Grid ──────────────────────────────────────────────────
  detailGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  detailGridLabel: {
    fontSize: 13,
    color: $variables.textSecondary,
  },
  detailGridValue: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.textPrimary,
  },

  // ─── Bottom Floating Actions ───────────────────────────────────────
  bottomActionsBar: {
    backgroundColor: $variables.white,
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
    flexDirection: 'row',
    gap: $variables.spacing.sm,
  },

  // ─── Skeletons ─────────────────────────────────────────────────────
  skeletonCard: {
    backgroundColor: $variables.cardBg,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: $variables.spacing.md,
    gap: 12,
  },

  // ─── Empty & Error States ──────────────────────────────────────────
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 56,
    paddingHorizontal: $variables.spacing.xl,
    gap: $variables.spacing.sm,
  },
  emptyIconWrap: {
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
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: $variables.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: $variables.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
  emptyBtn: {
    marginTop: $variables.spacing.sm,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.primaryDark,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },
});
