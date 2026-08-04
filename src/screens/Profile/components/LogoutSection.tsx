import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { memo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Polyline } from 'react-native-svg';

function LogoutIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
        stroke={Brand.error} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Polyline points="16 17 21 12 16 7"
        stroke={Brand.error} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 12H9" stroke={Brand.error} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

interface Props {
  visible: boolean;
  onLogoutPress: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export const LogoutSection = memo(function LogoutSection({ visible, onLogoutPress, onConfirm, onCancel }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <>
      <View style={styles.container}>
        <Pressable
          style={styles.logoutBtn}
          onPress={onLogoutPress}
          android_ripple={{ color: Brand.errorSoft, borderless: false }}>
          <LogoutIcon />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
        <Text style={styles.versionText}>Mubryx v1.0.0</Text>
      </View>

      {/* Confirmation bottom sheet */}
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={onCancel}>
        <Pressable style={styles.overlay} onPress={onCancel}>
          <Pressable
            style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}
            onPress={() => {}}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Log Out?</Text>
            <Text style={styles.sheetSubtitle}>
              You'll need to sign in again to access your bookings, wallet, and saved addresses.
            </Text>
            <Pressable
              style={styles.confirmBtn}
              onPress={onConfirm}
              android_ripple={{ color: '#FFCDD2', borderless: false }}>
              <Text style={styles.confirmText}>Yes, Log Out</Text>
            </Pressable>
            <Pressable
              style={styles.cancelBtn}
              onPress={onCancel}
              android_ripple={{ color: Brand.primarySoft, borderless: false }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Brand.offWhite,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    width: '100%',
    backgroundColor: Brand.white,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    paddingHorizontal: Spacing.base,
    borderWidth: 1.5,
    borderColor: Brand.errorSoft,
    justifyContent: 'center',
    overflow: 'hidden',
    ...Shadow.sm,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.error,
  },
  versionText: {
    ...Typography.caption,
    color: Brand.textMuted,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10,22,40,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Brand.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    ...Shadow.lg,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.border,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Brand.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  sheetSubtitle: {
    ...Typography.small,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  confirmBtn: {
    backgroundColor: Brand.error,
    borderRadius: Radius.full,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.white,
  },
  cancelBtn: {
    borderRadius: Radius.full,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Brand.border,
    overflow: 'hidden',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.textSecondary,
  },
});
