import { StyleSheet } from 'react-native';

// ── SCSS Variables ($variables) ───────────────────────────────────────────────
export const $variables = {
  // Spacing & Layout
  screenPadding: 16,
  badgeSize: 56, // Modern compact circular/squircle badge (Amazon / Flipkart standard)
  badgeRadius: 20, // Smooth rounded squircle

  // Typography & Brand Colors
  primary: '#0052CC',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  white: '#FFFFFF',

  // Subtle border & feather-light shadow
  badgeBorder: 'rgba(0, 0, 0, 0.05)',
  shadowSubtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
};

// ── SCSS Stylesheet ───────────────────────────────────────────────────────────
export const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: $variables.white,
    paddingTop: 16,
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: $variables.screenPadding,
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: $variables.textPrimary,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: $variables.textSecondary,
    marginTop: 2,
  },
  seeAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  seeAllPressed: {
    opacity: 0.6,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: $variables.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  itemWrap: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  itemButton: {
    width: '100%',
    alignItems: 'center',
  },
  itemPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.85,
  },
  iconBadge: {
    width: $variables.badgeSize,
    height: $variables.badgeSize,
    borderRadius: $variables.badgeRadius,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: $variables.badgeBorder,
    ...$variables.shadowSubtle,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: $variables.primary,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 6,
    elevation: 2,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  titleContainer: {
    height: 30, // Uniform 2-line height for exact grid alignment
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 6,
  },
  title: {
    fontSize: 11,
    fontWeight: '600',
    color: $variables.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
    paddingHorizontal: 2,
  },
});
