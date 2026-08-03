import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { isValidIndianNumber, useAuth } from '@/context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo, useCallback, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
    Circle,
    Ellipse,
    Path,
    Polygon,
    Rect
} from 'react-native-svg';

// ─── Design tokens (purple accent from image) ─────────────────────────────────
const PURPLE    = '#7C3AED';
const PURPLE_MID = '#8B5CF6';
const PURPLE_BTN = '#6D28D9';
const BG_FROM   = '#F5F3FF';
const BG_TO     = '#FAFAFE';

// ─── India flag (SVG, no emoji) ───────────────────────────────────────────────
function IndiaFlag({ size = 20 }: { size?: number }) {
  const h = size * 0.72;
  return (
    <Svg width={size} height={h} viewBox="0 0 20 14" style={{ borderRadius: 2 }}>
      <Rect width={20} height={4.67} y={0}    fill="#FF9933" />
      <Rect width={20} height={4.67} y={4.67} fill="#FFFFFF" />
      <Rect width={20} height={4.67} y={9.33} fill="#138808" />
      {/* Ashoka wheel (simplified circle) */}
      <Circle cx={10} cy={7} r={1.6} fill="none" stroke="#000080" strokeWidth={0.5} />
    </Svg>
  );
}

// ─── Green check icon ─────────────────────────────────────────────────────────
function CheckIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={10} fill="#22C55E" />
      <Path d="M8 12l3 3 5-5" stroke="#fff" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── Arrow right icon ─────────────────────────────────────────────────────────
function ArrowRight() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M12 5l7 7-7 7" stroke="#fff" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── Google icon ──────────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <Path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <Path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <Path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </Svg>
  );
}

// ─── Apple icon ───────────────────────────────────────────────────────────────
function AppleIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="#000">
      <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.28.07 2.17.65 2.92.69.96-.19 1.87-.79 3.1-.84 1.49.07 2.59.65 3.3 1.61-2.9 1.72-2.25 5.47.45 6.52-.56 1.49-1.29 2.97-1.77 4.9zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </Svg>
  );
}

// ─── Shield lock icon ─────────────────────────────────────────────────────────
function ShieldLockIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        fill={PURPLE + '22'} stroke={PURPLE} strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={9} y={11} width={6} height={5} rx={1}
        fill={PURPLE} />
      <Path d="M10 11V9a2 2 0 1 1 4 0v2" stroke={PURPLE} strokeWidth="1.8"
        strokeLinecap="round" />
    </Svg>
  );
}

// ─── 3-D house illustration (SVG, matches image style) ────────────────────────
function HouseIllustration() {
  // Soft purple-tinted 3D house SVG — matches the floating house in the image
  return (
    <Svg width={160} height={160} viewBox="0 0 160 160" fill="none">
      {/* Shadow ellipse */}
      <Ellipse cx={80} cy={148} rx={44} ry={8} fill="#C4B5FD" opacity={0.35} />

      {/* Main body */}
      <Rect x={32} y={72} width={96} height={72} rx={6} fill="#DDD6FE" />
      {/* Side wall (right face, darker) */}
      <Polygon points="128,72 148,56 148,128 128,144" fill="#C4B5FD" />
      {/* Roof left face */}
      <Polygon points="32,72 80,32 128,72" fill="#A78BFA" />
      {/* Roof right face (darker) */}
      <Polygon points="128,72 80,32 148,56 148,72" fill="#7C3AED" opacity={0.7} />

      {/* Chimney */}
      <Rect x={96} y={38} width={12} height={22} rx={2} fill="#7C3AED" opacity={0.8} />
      <Rect x={94} y={34} width={16} height={6} rx={2} fill="#6D28D9" />

      {/* Door */}
      <Rect x={64} y={108} width={28} height={36} rx={4} fill="#7C3AED" opacity={0.6} />
      <Circle cx={89} cy={128} r={2.5} fill="#DDD6FE" />

      {/* Windows – front */}
      <Rect x={38} y={84} width={22} height={18} rx={3} fill="#EDE9FE" />
      <Path d="M49 84v18M38 93h22" stroke="#A78BFA" strokeWidth={1} />

      <Rect x={100} y={84} width={22} height={18} rx={3} fill="#EDE9FE" />
      <Path d="M111 84v18M100 93h22" stroke="#A78BFA" strokeWidth={1} />

      {/* Window glow */}
      <Rect x={39} y={85} width={10} height={7} rx={2} fill="#FDE68A" opacity={0.7} />
      <Rect x={101} y={85} width={10} height={7} rx={2} fill="#FDE68A" opacity={0.7} />

      {/* Tree left */}
      <Ellipse cx={20} cy={116} rx={10} ry={14} fill="#A78BFA" opacity={0.6} />
      <Rect x={18} y={126} width={4} height={14} rx={2} fill="#7C3AED" opacity={0.4} />

      {/* Tree right */}
      <Ellipse cx={150} cy={100} rx={8} ry={11} fill="#C4B5FD" opacity={0.6} />
      <Rect x={148} y={108} width={4} height={10} rx={2} fill="#7C3AED" opacity={0.3} />

      {/* Decorative dots (background texture) */}
      {[16, 28, 40, 52, 64].map((x, i) => (
        <Circle key={i} cx={x} cy={20 + i * 6} r={1.5} fill="#A78BFA" opacity={0.3} />
      ))}
    </Svg>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

export const LoginScreen = memo(function LoginScreen() {
  const insets  = useSafeAreaInsets();
  const { sendOtp } = useAuth();
  const router  = useRouter();

  const [phone,   setPhone]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [focused, setFocused] = useState(false);

  const isValid = isValidIndianNumber(phone);

  const handlePhoneChange = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
    setError('');
  }, []);

  const handleSendOtp = useCallback(async () => {
    if (!isValid) { setError('Enter a valid 10-digit mobile number.'); return; }
    setError('');
    setLoading(true);
    const result = await sendOtp(phone);
    setLoading(false);
    if (!result.ok) { setError(result.error ?? 'Something went wrong. Please try again.'); return; }
    router.push('/otp' as any);
  }, [phone, isValid, sendOtp, router]);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_FROM} translucent={false} />

      {/* Full background gradient */}
      <LinearGradient
        colors={[BG_FROM, BG_TO, '#FFFFFF']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Top-right decorative circle */}
      <View style={s.decorCircle} />

      <ScrollView
        contentContainerStyle={[
          s.scroll,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        {/* ── Top hero section ──────────────────────────────────────────── */}
        <View style={s.heroSection}>
          {/* Left: logo + brand */}
          <View style={s.heroLeft}>
            <View style={s.logoMark}>
              <LinearGradient
                colors={[PURPLE, '#4F46E5']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={s.logoGrad}>
                <Text style={s.logoLetter}>M</Text>
              </LinearGradient>
            </View>
            <Text style={s.brandName}>Mubryx</Text>
            <View style={s.taglineRow}>
              <Text style={s.taglineNormal}>Home Services, </Text>
              <Text style={s.taglinePurple}>Simplified</Text>
            </View>
            {/* Underline accent */}
            <View style={s.brandUnderline} />
          </View>

          {/* Right: house illustration */}
          <View style={s.heroRight}>
            <HouseIllustration />
          </View>
        </View>

        {/* ── Main card ────────────────────────────────────────────────── */}
        <View style={s.card}>
          {/* Card heading */}
          <Text style={s.cardTitle}>Welcome Back! 👋</Text>
          <Text style={s.cardSubtitle}>Login or sign up to continue</Text>

          {/* Mobile number field */}
          <View style={s.fieldSection}>
            <Text style={s.fieldLabel}>Mobile Number</Text>

            <View style={[
              s.inputRow,
              focused && s.inputRowFocused,
              !!error && s.inputRowError,
            ]}>
              {/* Fixed India prefix — non-interactive, India-only product */}
              <View style={s.prefix}>
                <IndiaFlag size={22} />
                <Text style={s.prefixText}>+91</Text>
              </View>
              <View style={s.prefixDivider} />

              <TextInput
                style={s.input}
                placeholder="00000 00000"
                placeholderTextColor={Brand.textMuted}
                keyboardType="number-pad"
                value={phone}
                onChangeText={handlePhoneChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                maxLength={10}
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
              />

              {isValid && (
                <View style={s.checkIcon}>
                  <CheckIcon />
                </View>
              )}
            </View>

            {!!error
              ? <Text style={s.errorText}>{error}</Text>
              : <Text style={s.helperText}>We'll send you a one-time password (OTP)</Text>
            }
          </View>

          {/* Send OTP button */}
          <Pressable
            onPress={handleSendOtp}
            disabled={loading}
            style={({ pressed }) => [s.otpBtnWrap, pressed && { opacity: 0.88 }]}>
            <LinearGradient
              colors={[PURPLE, PURPLE_BTN]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={s.otpBtn}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : (
                  <>
                    <Text style={s.otpBtnText}>Send OTP</Text>
                    <View style={s.otpBtnArrow}>
                      <ArrowRight />
                    </View>
                  </>
                )}
            </LinearGradient>
          </Pressable>

          {/* Divider */}
          <View style={s.dividerRow}>
            <View style={s.dividerLine} />
            <Text style={s.dividerText}>or continue with</Text>
            <View style={s.dividerLine} />
          </View>

          {/* Social buttons */}
          <View style={s.socialRow}>
            <Pressable
              style={({ pressed }) => [s.socialBtn, pressed && { opacity: 0.8 }]}
              onPress={() => {}}>
              <GoogleIcon />
              <Text style={s.socialBtnText}>Google</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [s.socialBtn, pressed && { opacity: 0.8 }]}
              onPress={() => {}}>
              <AppleIcon />
              <Text style={s.socialBtnText}>Apple</Text>
            </Pressable>
          </View>
        </View>

        {/* ── Security notice ────────────────────────────────────────────── */}
        <View style={s.securityCard}>
          <ShieldLockIcon />
          <Text style={s.securityText}>
            Your data is safe and secure with us.{'\n'}We never share your details.
          </Text>
        </View>

        {/* ── City skyline silhouette ─────────────────────────────────────── */}
        <View style={s.skylineWrap} pointerEvents="none">
          <Svg width="100%" height={50} viewBox="0 0 375 50" preserveAspectRatio="none">
            <Path
              d="M0 50 L0 30 L20 30 L20 20 L35 20 L35 28 L50 28 L50 15 L65 15 L65 28 L75 28 L75 22 L85 22 L85 10 L100 10 L100 22 L110 22 L110 28 L120 28 L120 18 L135 18 L135 28 L145 28 L145 20 L165 20 L165 30 L180 30 L180 25 L195 25 L195 12 L210 12 L210 25 L225 25 L225 30 L240 30 L240 22 L255 22 L255 30 L265 30 L265 18 L280 18 L280 30 L295 30 L295 25 L310 25 L310 30 L325 30 L325 20 L340 20 L340 30 L355 30 L355 35 L375 35 L375 50 Z"
              fill={PURPLE + '14'}
            />
          </Svg>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_FROM,
  },

  // ── Top-right decorative bubble ───────────────────────────────────────────
  decorCircle: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: PURPLE_MID,
    opacity: 0.12,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.screen,
  },

  // ── Hero section ──────────────────────────────────────────────────────────
  heroSection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 28,
    minHeight: 160,
  },
  heroLeft: {
    flex: 1,
    paddingTop: 8,
  },
  heroRight: {
    marginBottom: -8,
    marginRight: -Spacing.screen,
  },

  logoMark: {
    marginBottom: 12,
    ...Shadow.sm,
    borderRadius: 18,
    alignSelf: 'flex-start',
  },
  logoGrad: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '800',
    color: Brand.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 36,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  taglineNormal: {
    ...Typography.body,
    color: Brand.textSecondary,
  },
  taglinePurple: {
    ...Typography.body,
    color: PURPLE,
    fontWeight: '600',
  },
  brandUnderline: {
    marginTop: 10,
    width: 36,
    height: 3,
    borderRadius: Radius.full,
    backgroundColor: PURPLE,
  },

  // ── Card ──────────────────────────────────────────────────────────────────
  card: {
    backgroundColor: Brand.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadow.card,
    marginBottom: Spacing.base,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Brand.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  cardSubtitle: {
    ...Typography.body,
    color: Brand.textSecondary,
    marginBottom: 20,
  },

  // ── Phone field ───────────────────────────────────────────────────────────
  fieldSection: {
    marginBottom: 6,
  },
  fieldLabel: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Brand.border,
    borderRadius: Radius.md,
    backgroundColor: Brand.white,
    overflow: 'hidden',
    marginBottom: 7,
  },
  inputRowFocused: {
    borderColor: PURPLE,
  },
  inputRowError: {
    borderColor: Brand.error,
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: Brand.surface,
  },
  prefixText: {
    ...Typography.bodyMedium,
    color: Brand.textPrimary,
    fontWeight: '700',
  },
  prefixDivider: {
    width: 1,
    height: 24,
    backgroundColor: Brand.border,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
    ...Typography.body,
    color: Brand.textPrimary,
    letterSpacing: 1,
  },
  checkIcon: {
    paddingRight: 12,
  },
  errorText: {
    ...Typography.caption,
    color: Brand.error,
    marginLeft: 2,
  },
  helperText: {
    ...Typography.caption,
    color: Brand.textMuted,
    marginLeft: 2,
  },

  // ── Send OTP button ───────────────────────────────────────────────────────
  otpBtnWrap: {
    marginTop: 20,
    borderRadius: Radius.full,
    overflow: 'hidden',
    ...Shadow.md,
  },
  otpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: Radius.full,
    gap: Spacing.md,
  },
  otpBtnText: {
    color: Brand.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  otpBtnArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Divider ───────────────────────────────────────────────────────────────
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.borderLight,
  },
  dividerText: {
    ...Typography.caption,
    color: Brand.textMuted,
  },

  // ── Social buttons ────────────────────────────────────────────────────────
  socialRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Brand.borderLight,
    backgroundColor: Brand.white,
  },
  socialBtnText: {
    ...Typography.smallMedium,
    color: Brand.textPrimary,
    fontWeight: '600',
  },

  // ── Security card ─────────────────────────────────────────────────────────
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PURPLE + '0A',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PURPLE + '20',
    paddingVertical: 12,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  securityText: {
    flex: 1,
    ...Typography.caption,
    color: Brand.textSecondary,
    lineHeight: 17,
  },

  // ── Skyline ───────────────────────────────────────────────────────────────
  skylineWrap: {
    marginHorizontal: -Spacing.screen,
    marginTop: Spacing.base,
  },
});
