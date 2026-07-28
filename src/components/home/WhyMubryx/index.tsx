import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Brand, Spacing, Typography, Radius, Shadow } from '@/constants/brand';
import { WHY_MUBRYX } from '@/constants/homeData';

const FeatureCard = memo(function FeatureCard({
  item,
}: {
  item: (typeof WHY_MUBRYX)[number];
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: item.color }]}>
        <Text style={styles.icon}>{item.icon}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc}>{item.desc}</Text>
    </View>
  );
});

export const WhyMubryx = memo(function WhyMubryx() {
  const rows = [
    WHY_MUBRYX.slice(0, 3),
    WHY_MUBRYX.slice(3, 6),
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Why Mubryx?</Text>
        <Text style={styles.sectionSub}>Trusted by 50,000+ customers</Text>
      </View>
      {rows.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((item) => (
            <FeatureCard key={item.id} item={item} />
          ))}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
    backgroundColor: Brand.white,
  },
  header: {
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Brand.textPrimary,
  },
  sectionSub: {
    ...Typography.small,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  card: {
    flex: 1,
    backgroundColor: Brand.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Brand.borderLight,
    ...Shadow.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  title: {
    ...Typography.caption,
    color: Brand.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  desc: {
    fontSize: 10,
    color: Brand.textMuted,
    textAlign: 'center',
    lineHeight: 14,
  },
});
