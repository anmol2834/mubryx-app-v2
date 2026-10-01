import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');
const GRID_GAP = 12;
const SCREEN_PADDING = 16;
const CARD_W = (SCREEN_W - SCREEN_PADDING * 2 - GRID_GAP) / 2;

// ── SCSS Variables ($variables) ───────────────────────────────────────────────
export const $variables = {
  // Spacing & Dimensions
  screenPadding: SCREEN_PADDING,
  gridGap: GRID_GAP,
  cardWidth: CARD_W,
  cardImageHeight: 124,

  // Colors
  primary: '#0052CC',
  primaryLight: '#EEF6FF',
  primaryDark: '#0747A6',
  white: '#FFFFFF',
  surfaceLight: '#F8FAFC',
  borderLight: '#F1F5F9',
  borderInput: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  starGreen: '#059669',
  starGreenBg: '#ECFDF5',

  // Radii
  radiusSm: 6,
  radiusMd: 12,
  radiusLg: 16,
  radiusPill: 999,

  // Shadows
  shadowSubtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  shadowPill: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
};

// ── SCSS Stylesheet ───────────────────────────────────────────────────────────
export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: $variables.white,
  },
  // Top App Bar
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: $variables.screenPadding,
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
    backgroundColor: $variables.white,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: $variables.radiusPill,
    backgroundColor: $variables.surfaceLight,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.96 }],
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  topBarRightPlaceholder: {
    width: 38,
  },

  // Main scroll content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: $variables.screenPadding,
    paddingTop: 14,
    paddingBottom: 40,
  },

  // Header Hero Section
  headerSection: {
    marginBottom: 14,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  eyebrowBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: $variables.radiusSm,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    color: $variables.starGreen,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: $variables.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: $variables.textSecondary,
    marginTop: 2,
  },

  // Search input
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.surfaceLight,
    borderWidth: 1,
    borderColor: $variables.borderInput,
    borderRadius: $variables.radiusMd,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: $variables.textPrimary,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
  },
  clearBtnText: {
    fontSize: 14,
    color: $variables.textMuted,
    fontWeight: '600',
  },

  // Filter chips track
  tabsTrack: {
    gap: 8,
    paddingBottom: 14,
  },
  tabPill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: $variables.radiusPill,
    backgroundColor: $variables.surfaceLight,
    borderWidth: 1,
    borderColor: $variables.borderInput,
  },
  tabPillActive: {
    backgroundColor: $variables.primary,
    borderColor: $variables.primary,
  },
  tabPillPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabPillTextActive: {
    color: $variables.white,
    fontWeight: '700',
  },

  // Grid
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: $variables.gridGap,
  },
  cardWrap: {
    width: $variables.cardWidth,
    backgroundColor: $variables.white,
    borderRadius: $variables.radiusLg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    ...$variables.shadowSubtle,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  cardImageWrap: {
    width: '100%',
    height: $variables.cardImageHeight,
    backgroundColor: $variables.surfaceLight,
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: $variables.borderLight,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  floatingTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: $variables.radiusSm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    ...$variables.shadowPill,
  },
  floatingTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  cardContent: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: $variables.textPrimary,
    lineHeight: 16,
    height: 32, // Exactly 2 lines for uniform alignment
  },
  cardDesc: {
    fontSize: 11,
    color: $variables.textSecondary,
    lineHeight: 14,
    height: 28, // Exactly 2 lines
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: $variables.starGreenBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    gap: 2,
  },
  ratingStar: {
    fontSize: 9,
    color: $variables.starGreen,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '700',
    color: $variables.starGreen,
  },
  reviewText: {
    fontSize: 10,
    color: $variables.textMuted,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
  },
  priceLabel: {
    fontSize: 9,
    color: $variables.textSecondary,
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: $variables.primary,
  },
  actionBtn: {
    backgroundColor: $variables.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: $variables.radiusSm,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primary,
  },

  // Skeleton Loader Grid
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: $variables.gridGap,
    paddingTop: 4,
  },
  skeletonCard: {
    width: $variables.cardWidth,
    backgroundColor: $variables.white,
    borderRadius: $variables.radiusLg,
    borderWidth: 1,
    borderColor: $variables.borderLight,
    overflow: 'hidden',
    ...$variables.shadowSubtle,
  },
  skeletonImage: {
    width: '100%',
    height: $variables.cardImageHeight,
    backgroundColor: '#E2E8F0',
  },
  skeletonBody: {
    padding: 10,
    gap: 6,
  },
  skeletonLine: {
    height: 12,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  skeletonLineSub: {
    height: 10,
    borderRadius: 3,
    backgroundColor: '#F1F5F9',
  },
  skeletonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: $variables.borderLight,
  },

  // Empty state
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: $variables.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: $variables.textSecondary,
    marginTop: 4,
  },
});
