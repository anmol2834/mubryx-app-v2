import { StyleSheet } from 'react-native';

/**
 * SCSS-inspired design tokens and stylesheet for Service Detail Screen
 * Styled following Flipkart & Amazon product & service catalog standards
 */
export const $variables = {
  // Brand & Accent Colors
  primary: '#0A84FF',
  primaryDark: '#0066CC',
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
  borderLight: '#E5E7EB',
  borderMedium: '#D1D5DB',
  divider: '#F1F5F9',

  // Typography
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  textSubtle: '#6B7280',
  textInverse: '#FFFFFF',

  // Status & Highlights
  green: '#059669',
  greenBg: '#ECFDF5',
  greenBorder: '#A7F3D0',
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
    backgroundColor: $variables.cardBg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    backgroundColor: $variables.cardBg,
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
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: $variables.primaryDark,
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

  // ─── Hero Overview Card ─────────────────────────────────────────────
  overviewCard: {
    marginHorizontal: $variables.spacing.screen,
    marginTop: $variables.spacing.md,
    backgroundColor: $variables.white,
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
  overviewTitle: {
    fontSize: 20,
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
    width: 80,
    height: 80,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.surface,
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
    paddingVertical: 14,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: $variables.divider,
  },
  trustItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  trustIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: $variables.surface,
    borderWidth: 1.5,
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
    fontSize: 18,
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
    padding: $variables.spacing.md,
    ...$variables.shadow.card,
  },
  cardSelected: {
    borderColor: $variables.primary,
    backgroundColor: '#FBFCFF',
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardImageWrapper: {
    width: 78,
    height: 78,
    borderRadius: $variables.radius.md,
    backgroundColor: $variables.surface,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardInfoCol: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 20,
  },
  cardPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  cardPrice: {
    fontSize: 16,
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
    marginTop: 4,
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
  },
  cardReviewsLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primaryDark,
  },

  // ─── Add Button / Checkbox (Amazon/Flipkart button) ────────────────
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: $variables.radius.sm,
    backgroundColor: $variables.white,
    borderWidth: 1.5,
    borderColor: $variables.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnSelected: {
    backgroundColor: $variables.amazonDark,
    borderColor: $variables.amazonDark,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: $variables.primaryDark,
  },
  addBtnTextSelected: {
    color: $variables.white,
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
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  bottomBarPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: $variables.white,
    marginTop: 1,
  },
  bottomBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: $variables.radius.pill,
    backgroundColor: $variables.primaryDark,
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
