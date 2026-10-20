import { StyleSheet } from 'react-native';

/**
 * Modern Flipkart & Amazon style tokens and stylesheet for Service Detail Screen
 * Built with pure StyleSheet for 60-120 FPS buttery-smooth scrolling with zero lag
 */
export const $variables = {
  // Brand & Accent Colors
  primary: '#0052CC',
  primaryDark: '#0747A6',
  primaryLight: '#EBF5FF',
  primarySoft: '#F0F7FF',
  flipkartBlue: '#2874F0',
  amazonOrange: '#FF9900',
  amazonDark: '#0F172A',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  background: '#F8FAFC',
  surface: '#F8FAFC',
  cardBg: '#FFFFFF',

  // Borders & Dividers
  borderLight: '#E2E8F0',
  borderMedium: '#CBD5E1',
  divider: '#F1F5F9',

  // Typography
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#94A3B8',
  textSubtle: '#64748B',
  textInverse: '#FFFFFF',

  // Status & Highlights
  green: '#16A34A',
  greenBg: '#DCFCE7',
  greenBorder: '#86EFAC',
  gold: '#F59E0B',

  // Spacings
  spacing: {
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
    xl: 20,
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
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    bottomBar: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -3 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 10,
    },
  },
};

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: $variables.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    backgroundColor: $variables.white,
    paddingBottom: 24,
  },

  // ─── Header (Flipkart / Amazon Top Bar) ─────────────────────────────
  headerRoot: {
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 10,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: $variables.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  headerTitleWrap: {
    flex: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: $variables.textSubtle,
    marginTop: 1,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: $variables.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: $variables.white,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: $variables.white,
  },

  // ─── Hero Overview Card (Flipkart/Amazon Banner) ───────────────────
  overviewCard: {
    marginHorizontal: $variables.spacing.screen,
    marginTop: $variables.spacing.sm,
    backgroundColor: '#F8FAFC',
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: $variables.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...$variables.shadow.hero,
  },
  overviewContent: {
    flex: 1,
    paddingRight: 12,
  },
  overviewBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: $variables.radius.xs,
    marginBottom: 6,
  },
  overviewBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.primary,
    letterSpacing: 0.5,
  },
  overviewTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  overviewDescription: {
    fontSize: 12,
    color: $variables.textSubtle,
    lineHeight: 18,
  },
  overviewImageBox: {
    width: 84,
    height: 84,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.white,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  overviewImage: {
    width: '100%',
    height: '100%',
  },

  // ─── Trust Indicators (Amazon A+ Content Badges) ────────────────────
  trustContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 12,
    marginTop: 8,
    backgroundColor: $variables.white,
    borderBottomWidth: 1,
    borderBottomColor: $variables.divider,
  },
  trustItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  trustIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.textPrimary,
    textAlign: 'center',
  },
  trustSubtitle: {
    fontSize: 10,
    color: $variables.textMuted,
    textAlign: 'center',
  },

  // ─── Section Header ────────────────────────────────────────────────
  sectionHeaderContainer: {
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: $variables.textSubtle,
    marginTop: 2,
  },

  // ─── Service Card (Flipkart / Amazon Product Card) ─────────────────
  cardContainer: {
    marginHorizontal: $variables.spacing.screen,
    marginBottom: $variables.spacing.md,
    backgroundColor: $variables.white,
    borderRadius: $variables.radius.lg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    padding: 14,
    ...$variables.shadow.card,
  },
  cardSelected: {
    borderColor: $variables.primary,
    backgroundColor: '#F8FAFF',
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardImageWrapper: {
    width: 90,
    height: 90,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageTag: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: $variables.green,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  cardImageTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: $variables.white,
  },
  cardInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 3,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 20,
  },
  cardRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  cardRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: $variables.green,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardRatingText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.white,
  },
  cardReviewCount: {
    fontSize: 11,
    color: $variables.textMuted,
  },
  cardPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 3,
  },
  cardPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: $variables.textPrimary,
  },
  cardOriginalPrice: {
    fontSize: 12,
    color: $variables.textMuted,
    textDecorationLine: 'line-through',
  },
  cardDiscountBadge: {
    backgroundColor: $variables.greenBg,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: $variables.radius.xs,
  },
  cardDiscountText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.green,
  },
  cardDescription: {
    fontSize: 11,
    color: $variables.textSubtle,
    lineHeight: 16,
    marginTop: 2,
  },
  cardWarrantyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  cardWarrantyText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.green,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: $variables.divider,
  },
  cardReviewsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  cardReviewsLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primary,
  },

  // ─── Add Button / Checkbox (Amazon/Flipkart button) ────────────────
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: $variables.radius.sm,
    backgroundColor: $variables.white,
    borderWidth: 1.5,
    borderColor: $variables.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 84,
  },
  addBtnSelected: {
    backgroundColor: $variables.amazonDark,
    borderColor: $variables.amazonDark,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: $variables.primary,
    letterSpacing: 0.3,
  },
  addBtnTextSelected: {
    color: $variables.white,
  },

  // ─── Infinite Scroll Footer ─────────────────────────────────────────
  footerContainer: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  loadingMoreText: {
    fontSize: 12,
    fontWeight: '600',
    color: $variables.textSubtle,
  },
  endOfListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: $variables.spacing.screen,
    paddingVertical: 16,
    gap: 10,
  },
  endOfListLine: {
    flex: 1,
    height: 1,
    backgroundColor: $variables.borderLight,
  },
  endOfListBadge: {
    backgroundColor: $variables.surface,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: $variables.radius.pill,
    borderWidth: 1,
    borderColor: $variables.borderLight,
  },
  endOfListBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textSubtle,
  },

  // ─── Floating Bottom Booking Bar ───────────────────────────────────
  bottomBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: $variables.amazonDark,
    paddingHorizontal: $variables.spacing.screen,
    paddingTop: 12,
    ...$variables.shadow.bottomBar,
  },
  bottomBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomBarCount: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  bottomBarPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: $variables.white,
    marginTop: 1,
  },
  bottomBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.primary,
  },
  bottomBarBtnDisabled: {
    backgroundColor: '#334155',
  },
  bottomBarBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.white,
  },
});
