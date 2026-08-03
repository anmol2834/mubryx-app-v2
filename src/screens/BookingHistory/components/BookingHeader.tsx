import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

function CalendarIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={Brand.primary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Path d="M8 2v4M16 2v4M3 10h18" stroke={Brand.primary} strokeWidth="1.8" strokeLinecap="round" />
        <Path d="M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
          stroke={Brand.primary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Svg>
  );
}

interface Props {
  completedCount: number;
  upcomingCount: number;
}

export const BookingHeader = memo(function BookingHeader({ completedCount, upcomingCount }: Props) {
  return (
    <View style={s.container}>
      <View style={s.titleRow}>
        <View>
          <Text style={s.title}>Booking & History</Text>
          <Text style={s.subtitle}>Manage all your service appointments</Text>
        </View>
        <View style={s.iconBadge}>
          <CalendarIcon />
        </View>
      </View>

      <View style={s.statsRow}>
        <View style={s.statItem}>
          <Text style={s.statNum}>{completedCount}</Text>
          <Text style={s.statLabel}>Completed</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.statItem}>
          <Text style={[s.statNum, { color: Brand.primary }]}>{upcomingCount}</Text>
          <Text style={s.statLabel}>Upcoming</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.statItem}>
          <Text style={[s.statNum, { color: '#E65100' }]}>{completedCount + upcomingCount}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    backgroundColor: Brand.white,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Brand.borderLight,
    gap: Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { ...Typography.h2, color: Brand.textPrimary },
  subtitle: { ...Typography.small, color: Brand.textMuted, marginTop: 2 },
  iconBadge: {
    width: 44, height: 44,
    borderRadius: Radius.md,
    backgroundColor: Brand.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Brand.offWhite,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    paddingVertical: Spacing.sm,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statDivider: { width: 1, backgroundColor: Brand.border, marginVertical: 4 },
  statNum: { ...Typography.h3, color: '#2E7D32', fontWeight: '700' },
  statLabel: { ...Typography.caption, color: Brand.textMuted },
});
