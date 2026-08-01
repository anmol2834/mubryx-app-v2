import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { TIER_COLORS, type UserProfile } from '../constants';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function BellIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
        stroke={Brand.textPrimary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M13.73 21a2 2 0 0 1-3.46 0"
        stroke={Brand.textPrimary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SettingsIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={Brand.textPrimary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        stroke={Brand.textPrimary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CameraIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
        stroke={Brand.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="12" cy="13" r="4" stroke={Brand.white} strokeWidth="2" />
    </Svg>
  );
}

function VerifiedIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill={Brand.primary}>
      <Path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
      <Polyline points="9 12 11 14 15 10" stroke={Brand.white} strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

function EditIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke={Brand.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke={Brand.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

interface Props {
  user: UserProfile;
  onEditProfile: () => void;
  onNotifications: () => void;
  onSettings: () => void;
}

export const ProfileHero = memo(function ProfileHero({ user, onEditProfile, onNotifications, onSettings }: Props) {
  const tier = TIER_COLORS[user.loyaltyTier];
  const greeting = getGreeting();

  return (
    <View style={s.container}>
      {/* Top bar: greeting + icons */}
      <View style={s.topBar}>
        <View style={s.greetingCol}>
          <Text style={s.greeting}>{greeting} 👋</Text>
          <Text style={s.greetingName}>{user.name.split(' ')[0]}</Text>
        </View>
        <View style={s.iconRow}>
          <Pressable style={s.iconBtn} onPress={onNotifications} hitSlop={8}
            android_ripple={{ color: Brand.surface, borderless: true, radius: 20 }}>
            <BellIcon />
            {/* Notification dot */}
            <View style={s.notifDot} />
          </Pressable>
          <Pressable style={s.iconBtn} onPress={onSettings} hitSlop={8}
            android_ripple={{ color: Brand.surface, borderless: true, radius: 20 }}>
            <SettingsIcon />
          </Pressable>
        </View>
      </View>

      {/* User card */}
      <View style={s.userCard}>
        {/* Avatar */}
        <View style={s.avatarSection}>
          <View style={s.avatarWrap}>
            <View style={[s.avatar, { backgroundColor: user.avatarColor }]}>
              <Text style={s.avatarText}>{user.avatarInitials}</Text>
            </View>
            <Pressable style={s.cameraBtn} onPress={onEditProfile} hitSlop={8}>
              <CameraIcon />
            </Pressable>
          </View>
        </View>

        {/* Info */}
        <View style={s.infoSection}>
          <View style={s.nameRow}>
            <Text style={s.name} numberOfLines={1}>{user.name}</Text>
            {user.isVerified && <VerifiedIcon />}
          </View>
          <Text style={s.phone}>{user.phone}</Text>
          <Text style={s.email} numberOfLines={1}>{user.email}</Text>

          {/* Tier + member since */}
          <View style={s.metaRow}>
            <View style={[s.tierBadge, { backgroundColor: tier.bg, borderColor: tier.border }]}>
              <Text style={[s.tierText, { color: tier.text }]}>⭐ {user.loyaltyTier}</Text>
            </View>
            <Text style={s.memberSince}>Since {user.memberSince}</Text>
          </View>
        </View>
      </View>

      {/* Profile completion */}
      <View style={s.completionWrap}>
        <View style={s.completionHeader}>
          <Text style={s.completionLabel}>Profile Completion</Text>
          <Text style={s.completionPct}>{user.profileCompletion}%</Text>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${user.profileCompletion}%` as any }]} />
        </View>
        {user.profileCompletion < 100 && (
          <Text style={s.completionHint}>Add your email to complete your profile</Text>
        )}
      </View>

      {/* Edit profile button */}
      <Pressable style={s.editBtn} onPress={onEditProfile}
        android_ripple={{ color: Brand.primarySoft, borderless: false }}>
        <EditIcon />
        <Text style={s.editBtnText}>Edit Profile</Text>
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    backgroundColor: Brand.white,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Brand.borderLight,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  greetingCol: { gap: 2 },
  greeting: {
    ...Typography.small,
    color: Brand.textSecondary,
    fontWeight: '500',
  },
  greetingName: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.textPrimary,
    letterSpacing: -0.4,
  },
  iconRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Brand.error,
    borderWidth: 1.5,
    borderColor: Brand.surface,
  },
  userCard: {
    flexDirection: 'row',
    gap: Spacing.base,
    alignItems: 'flex-start',
    marginBottom: Spacing.base,
  },
  avatarSection: {},
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.white,
    letterSpacing: -0.5,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Brand.white,
  },
  infoSection: { flex: 1, gap: 3, paddingTop: 4 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.textPrimary,
    letterSpacing: -0.3,
    flex: 1,
  },
  phone: {
    ...Typography.small,
    color: Brand.textSecondary,
    fontWeight: '500',
  },
  email: {
    ...Typography.caption,
    color: Brand.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 4,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  tierText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  memberSince: {
    ...Typography.caption,
    color: Brand.textMuted,
  },
  completionWrap: {
    marginBottom: Spacing.base,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  completionLabel: {
    ...Typography.caption,
    color: Brand.textSecondary,
    fontWeight: '600',
  },
  completionPct: {
    ...Typography.caption,
    color: Brand.primary,
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    backgroundColor: Brand.surface,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Brand.primary,
    borderRadius: Radius.full,
  },
  completionHint: {
    ...Typography.caption,
    color: Brand.textMuted,
    marginTop: 4,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Brand.primary,
    overflow: 'hidden',
  },
  editBtnText: {
    ...Typography.smallMedium,
    color: Brand.primary,
    fontWeight: '700',
  },
});
