import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');

// ── SCSS Variables ($variables) ───────────────────────────────────────────────
export const $variables = {
  // Spacing & Dimensions
  screenPadding: 16,
  bannerWidth: SCREEN_W - 32,
  bannerHeight: (SCREEN_W - 32) * 0.52,
  bannerGap: 12,

  // Colors
  primary: '#0052CC',
  primaryDark: '#0747A6',
  white: '#FFFFFF',
  cardBg: '#F8FAFC',
  borderColor: '#E2E8F0',
  dotActive: '#0052CC',
  dotInactive: '#CBD5E1',

  // Border Radius
  radiusLg: 18,
  radiusPill: 999,

  // Shadows
  shadowSubtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
};

// ── SCSS Stylesheet ───────────────────────────────────────────────────────────
export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: $variables.white,
  },
  listContent: {
    paddingHorizontal: $variables.screenPadding,
    alignItems: 'center',
  },
  bannerWrap: {
    width: $variables.bannerWidth,
    marginRight: $variables.bannerGap,
  },
  bannerCard: {
    width: '100%',
    height: $variables.bannerHeight,
    borderRadius: $variables.radiusLg,
    overflow: 'hidden',
    backgroundColor: $variables.cardBg,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
    height: 10,
  },
  dot: {
    height: 6,
    borderRadius: $variables.radiusPill,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 22,
    backgroundColor: $variables.dotActive,
  },
  dotInactive: {
    width: 6,
    backgroundColor: $variables.dotInactive,
    opacity: 0.6,
  },
});
