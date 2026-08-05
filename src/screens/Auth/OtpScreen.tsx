import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import AnimatedRN, {
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

// ─── Design tokens (match login screen) ──────────────────────────────────────
const INK     = '#111111';   // dark buttons to match login theme
const INK_BTN = '#222222';

const OTP_LENGTH     = 6;
const RESEND_SECONDS = 60;

// ─── Icons ────────────────────────────────────────────────────────────────────

function ShieldIcon() {
  return (
    <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={Brand.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 12l2 2 4-4"
        stroke={Brand.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 5l-7 7 7 7"
        stroke={Brand.textPrimary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ArrowRight() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M12 5l7 7-7 7"
        stroke={Brand.white} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── OTP Box ──────────────────────────────────────────────────────────────────

interface OtpBoxProps {
  value: string;
  isFocused: boolean;
  hasError: boolean;
  isSuccess: boolean;
}

const OtpBox = memo(function OtpBox({ value, isFocused, hasError, isSuccess }: OtpBoxProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (value) {
      scale.value = withSequence(
        withTiming(1.12, { duration: 80 }),
        withTiming(1,    { duration: 80 }),
      );
    }
  }, [value]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedRN.View style={[
      s.otpBox,
      isFocused  && s.otpBoxFocused,
      !!value && !hasError && !isSuccess && s.otpBoxFilled,
      hasError   && s.otpBoxError,
      isSuccess  && s.otpBoxSuccess,
      animStyle,
    ]}>
      <Text style={[s.otpDigit, hasError && s.otpDigitError, isSuccess && s.otpDigitSuccess]}>
        {value || ''}
      </Text>
      {!value && !isFocused && <View style={s.otpDot} />}
    </AnimatedRN.View>
  );
});

/** 98••••••21 */
function maskPhone(phone: string): string {
  if (phone.length !== 10) return '••••••••••';
  return `${phone.slice(0, 2)}••••••${phone.slice(-2)}`;
}

// ─── Name Toaster Modal (slides down from top) ───────────────────────────────

interface NameToasterProps {
  visible: boolean;
  onSubmit: (name: string) => Promise<void>;
}

const NameToaster = memo(function NameToaster({ visible, onSubmit }: NameToasterProps) {
  const insets      = useSafeAreaInsets();
  const slideY      = useRef(new Animated.Value(-340)).current;
  const backdropOp  = useRef(new Animated.Value(0)).current;

  const [name,    setName]    = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const inputRef  = useRef<TextInput>(null);

  const isValid = name.trim().length >= 2;

  // Slide in / out
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideY, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
        Animated.timing(backdropOp, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(() => inputRef.current?.focus(), 100);
      });
    } else {
      Animated.parallel([
        Animated.timing(slideY, { toValue: -340, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const handleSubmit = useCallback(async () => {
    if (!isValid) { setError('Please enter your full name (at least 2 characters).'); return; }
    setError('');
    setLoading(true);
    try {
      await onSubmit(name.trim());
    } catch (err: any) {
      setError(err?.message || 'Failed to save name. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [name, isValid, onSubmit]);

  if (!visible) return null;

  return (
    <Modal transparent animationType="none" statusBarTranslucent>
      {/* Dark backdrop */}
      <Animated.View style={[ns.backdrop, { opacity: backdropOp }]} />

      {/* Toaster card slides from top */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'position' : undefined}
        style={ns.kavWrap}
        pointerEvents="box-none">
        <Animated.View
          style={[
            ns.card,
            { paddingTop: insets.top + 16 },
            { transform: [{ translateY: slideY }] },
          ]}>
          {/* Drag pill */}
          <View style={ns.pill} />

          {/* Header */}
          <View style={ns.headerRow}>
            <Text style={ns.wave}>👋</Text>
            <View>
              <Text style={ns.title}>Almost there!</Text>
              <Text style={ns.subtitle}>What should we call you?</Text>
            </View>
          </View>

          {/* Name input */}
          <View style={ns.fieldWrap}>
            <Text style={ns.label}>Your Name</Text>
            <TextInput
              ref={inputRef}
              style={[ns.input, !!error && ns.inputError]}
              placeholder="e.g. Arjun Mehta"
              placeholderTextColor={Brand.textMuted}
              value={name}
              onChangeText={(t) => { setName(t); setError(''); }}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            {!!error
              ? <Text style={ns.errorText}>{typeof error === 'string' ? error : (error as any)?.message || String(error)}</Text>
              : <Text style={ns.helperText}>This is how you'll appear in your profile.</Text>
            }
          </View>

          {/* Submit button */}
          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            style={({ pressed }) => [ns.btnWrap, pressed && { opacity: 0.88 }]}>
            <LinearGradient
              colors={[INK, INK_BTN]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={ns.btn}>
              {loading
                ? <ActivityIndicator color={Brand.white} />
                : (
                  <>
                    <Text style={ns.btnText}>Let's Go</Text>
                    <View style={ns.btnArrow}><ArrowRight /></View>
                  </>
                )}
            </LinearGradient>
          </Pressable>

          {/* Bottom pill / safe area */}
          <View style={{ height: insets.bottom + 8 }} />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const ns = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  kavWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  card: {
    backgroundColor: Brand.white,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.base,
    gap: Spacing.lg,
    ...Platform.select({
      ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  pill: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Brand.border,
    marginBottom: Spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  wave: { fontSize: 32 },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Brand.textPrimary,
    letterSpacing: -0.4,
  },
  subtitle: {
    ...Typography.body,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  fieldWrap: { gap: 8 },
  label: {
    ...Typography.smallMedium,
    color: Brand.textSecondary,
    fontWeight: '600' as const,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Brand.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '500' as const,
    color: Brand.textPrimary,
    backgroundColor: Brand.white,
  },
  inputError:  { borderColor: Brand.error },
  errorText:   { ...Typography.caption, color: Brand.error },
  helperText:  { ...Typography.caption, color: Brand.textMuted },
  btnWrap: {
    borderRadius: Radius.full,
    overflow: 'hidden',
    ...Shadow.md,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: Radius.full,
    gap: Spacing.md,
  },
  btnText: {
    color: Brand.white,
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 0.3,
  },
  btnArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ─── OTP Screen ───────────────────────────────────────────────────────────────

export const OtpScreen = memo(function OtpScreen() {
  const insets = useSafeAreaInsets();
  const { pendingPhone, devOtp, verifyOtp, sendOtp, completeRegistration } = useAuth();
  const { openSearchModal, address } = useLocation();
  const router = useRouter();

  const [showNameToaster, setShowNameToaster] = useState(false);

  const [digits,       setDigits]       = useState<string[]>(
    devOtp && devOtp.length === OTP_LENGTH ? devOtp.split('') : Array(OTP_LENGTH).fill('')
  );
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [isSuccess,    setIsSuccess]    = useState(false);
  const [timer,        setTimer]        = useState(RESEND_SECONDS);
  const [resending,    setResending]    = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-fill devOtp if available
  useEffect(() => {
    if (devOtp && devOtp.length === OTP_LENGTH) {
      setDigits(devOtp.split(''));
    }
  }, [devOtp]);

  // Auto-focus first box
  useEffect(() => {
    const t = setTimeout(() => inputRefs.current[0]?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  // Countdown
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(RESEND_SECONDS);
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); return 0; }
        return t - 1;
      });
    }, 1000);
  }, []);

  const handleChange = useCallback((text: string, index: number) => {
    setError('');
    setIsSuccess(false);
    if (text.length === OTP_LENGTH && /^\d+$/.test(text)) {
      const newDigits = text.split('');
      setDigits(newDigits);
      inputRefs.current[OTP_LENGTH - 1]?.focus();
      setFocusedIndex(OTP_LENGTH - 1);
      return;
    }
    const digit = text.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  }, [digits]);

  const handleKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace') {
      setError('');
      const newDigits = [...digits];
      if (newDigits[index]) {
        newDigits[index] = '';
        setDigits(newDigits);
      } else if (index > 0) {
        newDigits[index - 1] = '';
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
        setFocusedIndex(index - 1);
      }
    }
  }, [digits]);

  const handleVerify = useCallback(async () => {
    const otp = digits.join('');
    if (otp.length < OTP_LENGTH) { setError('Please enter the complete 6-digit OTP.'); return; }
    setLoading(true);
    setError('');
    const result = await verifyOtp(otp);
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Verification failed. Please try again.');
      setDigits(Array(OTP_LENGTH).fill(''));
      setTimeout(() => { inputRefs.current[0]?.focus(); setFocusedIndex(0); }, 50);
      return;
    }

    setIsSuccess(true);

    if (result.isNewUser) {
      setTimeout(() => setShowNameToaster(true), 300);
    } else {
      router.replace('/');
      setTimeout(() => openSearchModal(), 400);
    }
  }, [digits, verifyOtp, router, openSearchModal]);

  const handleResend = useCallback(async () => {
    if (timer > 0 || !pendingPhone) return;
    setResending(true);
    setDigits(Array(OTP_LENGTH).fill(''));
    setError('');
    setIsSuccess(false);
    await sendOtp(pendingPhone);
    setResending(false);
    resetTimer();
    setTimeout(() => { inputRefs.current[0]?.focus(); setFocusedIndex(0); }, 50);
  }, [timer, pendingPhone, sendOtp, resetTimer]);

  const handleNameSubmit = useCallback(async (name: string) => {
    const res = await completeRegistration(name);
    if (!res.ok) {
      throw new Error(res.error || 'Failed to save full name.');
    }
    router.replace('/');
    setTimeout(() => openSearchModal(), 400);
  }, [completeRegistration, router, openSearchModal]);

  const timerLabel = `${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`;

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.offWhite} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            s.scroll,
            { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Back */}
          <Pressable style={s.backBtn} onPress={() => router.back()} hitSlop={12}>
            <ArrowLeft />
          </Pressable>

          {/* Hero */}
          <AnimatedRN.View entering={FadeInDown.duration(600).springify()} style={s.hero}>
            <LinearGradient
              colors={['#111111', '#333333']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={s.shieldBadge}>
              <ShieldIcon />
            </LinearGradient>
            <Text style={s.brand}>Mubryx</Text>
            <View style={s.decorLine} />
          </AnimatedRN.View>

          {/* Card */}
          <AnimatedRN.View entering={FadeInUp.delay(200).duration(600).springify()} style={s.card}>
            <Text style={s.heading}>Verify OTP</Text>
            <Text style={s.subheading}>
              Enter the 6-digit OTP sent to{'\n'}
              <Text style={s.phoneHighlight}>+91 {maskPhone(pendingPhone)}</Text>
            </Text>

            {!!devOtp && (
              <View style={s.devOtpBanner}>
                <Text style={s.devOtpText}>💡 Dev Mode OTP: <Text style={s.devOtpCode}>{devOtp}</Text></Text>
              </View>
            )}

            {/* OTP boxes */}
            <View style={s.otpContainer}>
              <View style={s.otpRow}>
                {digits.map((d, i) => (
                  <OtpBox
                    key={i}
                    value={d}
                    isFocused={focusedIndex === i}
                    hasError={!!error}
                    isSuccess={isSuccess}
                  />
                ))}
              </View>
              {/* Invisible inputs */}
              <View style={[StyleSheet.absoluteFill, s.hiddenInputs]}>
                {digits.map((_, i) => (
                  <TextInput
                    key={i}
                    ref={(r) => { inputRefs.current[i] = r; }}
                    style={s.hiddenInput}
                    keyboardType="number-pad"
                    maxLength={i === 0 ? OTP_LENGTH : 1}
                    value={digits[i]}
                    onChangeText={(t) => handleChange(t, i)}
                    onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                    onFocus={() => setFocusedIndex(i)}
                    caretHidden
                    selectTextOnFocus
                    textContentType="oneTimeCode"
                  />
                ))}
              </View>
            </View>

            {/* Error */}
            {!!error && (
              <AnimatedRN.View entering={FadeInDown.duration(300)} style={s.errorWrap}>
                <Text style={s.errorText}>{typeof error === 'string' ? error : (error as any)?.message || String(error)}</Text>
              </AnimatedRN.View>
            )}

            {/* Success */}
            {isSuccess && (
              <AnimatedRN.View entering={FadeInDown.duration(300)} style={s.successWrap}>
                <Text style={s.successText}>✓  OTP Verified!</Text>
              </AnimatedRN.View>
            )}

            {/* Verify button */}
            <Pressable
              onPress={handleVerify}
              disabled={loading || isSuccess}
              style={[s.btnWrap, (loading || isSuccess) && { opacity: 0.8 }]}>
              <LinearGradient
                colors={isSuccess ? [Brand.success, Brand.success] : ['#111111', '#333333']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={s.btn}>
                {loading
                  ? <ActivityIndicator color={Brand.white} />
                  : <Text style={s.btnText}>{isSuccess ? '✓  Verified' : 'Verify OTP'}</Text>}
              </LinearGradient>
            </Pressable>

            {/* Resend */}
            <View style={s.resendRow}>
              {timer > 0 ? (
                <View style={s.timerWrap}>
                  <Text style={s.timerLabel}>Resend OTP in </Text>
                  <Text style={s.timerCount}>{timerLabel}</Text>
                </View>
              ) : (
                <Pressable onPress={handleResend} disabled={resending} hitSlop={8}>
                  {resending
                    ? <ActivityIndicator size="small" color={INK} />
                    : <Text style={s.resendLink}>Resend OTP</Text>}
                </Pressable>
              )}
            </View>

            {/* Security note */}
            <View style={s.securityNote}>
              <Text style={s.securityText}>
                🔒  Your OTP is sent via SMS to your registered mobile number.
              </Text>
            </View>
          </AnimatedRN.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Name toaster — slides from top, shown only for new users */}
      <NameToaster visible={showNameToaster} onSubmit={handleNameSubmit} />
    </View>
  );
});

const BOX_SIZE = 46;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.offWhite },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.screen },

  backBtn: {
    width: 40, height: 40, borderRadius: Radius.sm,
    backgroundColor: Brand.white, alignItems: 'center', justifyContent: 'center',
    marginBottom: 16, ...Shadow.sm,
  },

  hero: { alignItems: 'center', marginBottom: 28 },
  shieldBadge: {
    width: 76, height: 76, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14, ...Shadow.lg,
  },
  brand: { fontSize: 30, fontWeight: '800', color: Brand.textPrimary, letterSpacing: -0.5 },
  decorLine: { marginTop: 12, width: 40, height: 3, borderRadius: Radius.full, backgroundColor: '#111111' },

  card: {
    backgroundColor: Brand.white, borderRadius: Radius.xl,
    padding: Spacing.xl, ...Shadow.card,
  },
  heading: { ...Typography.h1, color: Brand.textPrimary, marginBottom: 8 },
  subheading: { ...Typography.body, color: Brand.textSecondary, marginBottom: 28, lineHeight: 24 },
  phoneHighlight: { color: Brand.textPrimary, fontWeight: '700' },

  otpContainer: { position: 'relative', marginBottom: 16 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between' },
  otpBox: {
    width: BOX_SIZE, height: BOX_SIZE + 10,
    borderRadius: Radius.md, borderWidth: 1.5,
    borderColor: Brand.border, backgroundColor: Brand.offWhite,
    alignItems: 'center', justifyContent: 'center',
  },
  otpBoxFocused:  { borderColor: '#111111', backgroundColor: Brand.white, ...Shadow.sm },
  otpBoxFilled:   { borderColor: '#111111', backgroundColor: Brand.white },
  otpBoxError:    { borderColor: Brand.error, backgroundColor: Brand.errorSoft },
  otpBoxSuccess:  { borderColor: Brand.success, backgroundColor: Brand.successSoft },
  otpDigit:       { fontSize: 22, fontWeight: '700', color: Brand.textPrimary },
  otpDigitError:  { color: Brand.error },
  otpDigitSuccess:{ color: Brand.success },
  otpDot:         { width: 6, height: 6, borderRadius: 3, backgroundColor: Brand.border },

  hiddenInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  hiddenInput:  { width: BOX_SIZE, height: BOX_SIZE + 10, opacity: 0 },

  errorWrap: {
    backgroundColor: Brand.errorSoft, borderRadius: Radius.sm,
    paddingVertical: 10, paddingHorizontal: 14, marginBottom: 12,
  },
  errorText: { ...Typography.smallMedium, color: Brand.error, textAlign: 'center' },

  successWrap: {
    backgroundColor: Brand.successSoft, borderRadius: Radius.sm,
    paddingVertical: 10, paddingHorizontal: 14, marginBottom: 12,
  },
  successText: { ...Typography.smallMedium, color: Brand.success, textAlign: 'center', fontWeight: '600' },

  btnWrap: { borderRadius: Radius.full, overflow: 'hidden', ...Shadow.md },
  btn:     { paddingVertical: 16, alignItems: 'center', borderRadius: Radius.full },
  btnText: { color: Brand.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  resendRow:   { alignItems: 'center', marginTop: 20 },
  timerWrap:   { flexDirection: 'row', alignItems: 'center' },
  timerLabel:  { ...Typography.small, color: Brand.textMuted },
  timerCount:  { ...Typography.smallMedium, color: '#111111', fontWeight: '700' },
  resendLink:  { ...Typography.bodyMedium, color: '#111111', fontWeight: '700' },

  securityNote: {
    marginTop: 20, paddingVertical: 10, paddingHorizontal: 14,
    backgroundColor: Brand.surface, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Brand.borderLight,
  },
  securityText: { ...Typography.caption, color: Brand.textSecondary, textAlign: 'center', lineHeight: 18 },
  devOtpBanner: {
    backgroundColor: '#FEF3C7', borderRadius: Radius.sm,
    paddingVertical: 8, paddingHorizontal: 12, marginBottom: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#FCD34D',
  },
  devOtpText: { fontSize: 13, color: '#92400E', fontWeight: '600' },
  devOtpCode: { fontSize: 14, color: '#78350F', fontWeight: '800', letterSpacing: 2 },
});
