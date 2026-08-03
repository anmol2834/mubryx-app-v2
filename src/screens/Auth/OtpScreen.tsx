import { useAuth } from '@/context/AuthContext';
import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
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
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

function ShieldIcon() {
  return (
    <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={Brand.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path d="M9 12l2 2 4-4" stroke={Brand.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 5l-7 7 7 7" stroke={Brand.textPrimary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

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
        withTiming(1, { duration: 80 }),
      );
    }
  }, [value]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      style={[
        s.otpBox,
        isFocused && s.otpBoxFocused,
        !!value && !hasError && !isSuccess && s.otpBoxFilled,
        hasError && s.otpBoxError,
        isSuccess && s.otpBoxSuccess,
        animStyle,
      ]}>
      <Text style={[s.otpDigit, hasError && s.otpDigitError, isSuccess && s.otpDigitSuccess]}>
        {value || ''}
      </Text>
      {!value && !isFocused && <View style={s.otpDot} />}
    </Animated.View>
  );
});

/** Masks a 10-digit phone: 98••••••21 */
function maskPhone(phone: string): string {
  if (phone.length !== 10) return '••••••••••';
  return `${phone.slice(0, 2)}••••••${phone.slice(-2)}`;
}

export const OtpScreen = memo(function OtpScreen() {
  const insets = useSafeAreaInsets();
  const { pendingPhone, verifyOtp, sendOtp } = useAuth();
  const router = useRouter();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-focus first box on mount
  useEffect(() => {
    const t = setTimeout(() => inputRefs.current[0]?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  // Countdown timer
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

    // Handle auto-read / paste of full OTP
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
    // AuthGate in _layout.tsx handles redirect to dashboard automatically
  }, [digits, verifyOtp]);

  const handleResend = useCallback(async () => {
    if (timer > 0 || !pendingPhone) return;
    setResending(true);
    setDigits(Array(OTP_LENGTH).fill(''));
    setError('');
    setIsSuccess(false);
    await sendOtp(pendingPhone, true);
    setResending(false);
    resetTimer();
    setTimeout(() => { inputRefs.current[0]?.focus(); setFocusedIndex(0); }, 50);
  }, [timer, pendingPhone, sendOtp, resetTimer]);

  const timerLabel = `${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`;

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.offWhite} />
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        {/* Back */}
        <Pressable style={s.backBtn} onPress={() => router.back()} hitSlop={12}>
          <ArrowLeft />
        </Pressable>

        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600).springify()} style={s.hero}>
          <LinearGradient
            colors={['#7C3AED', '#2563EB']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.shieldBadge}>
            <ShieldIcon />
          </LinearGradient>
          <Text style={s.brand}>Mubryx</Text>
          <View style={s.decorLine} />
        </Animated.View>

        {/* Card */}
        <Animated.View entering={FadeInUp.delay(200).duration(600).springify()} style={s.card}>
          <Text style={s.heading}>Verify OTP</Text>
          <Text style={s.subheading}>
            Enter the 6-digit OTP sent to{'\n'}
            <Text style={s.phoneHighlight}>+91 {maskPhone(pendingPhone)}</Text>
          </Text>

          {/* OTP input */}
          <View style={s.otpContainer}>
            {/* Visual boxes */}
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
            {/* Invisible inputs overlaid on boxes */}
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
            <Animated.View entering={FadeInDown.duration(300)} style={s.errorWrap}>
              <Text style={s.errorText}>{error}</Text>
            </Animated.View>
          )}

          {/* Success */}
          {isSuccess && (
            <Animated.View entering={FadeInDown.duration(300)} style={s.successWrap}>
              <Text style={s.successText}>✓  OTP Verified! Redirecting…</Text>
            </Animated.View>
          )}

          {/* Verify button */}
          <Pressable onPress={handleVerify} disabled={loading || isSuccess} style={s.btnWrap}>
            <LinearGradient
              colors={isSuccess ? [Brand.success, Brand.success] : ['#7C3AED', '#2563EB']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={s.btn}>
              {loading
                ? <ActivityIndicator color={Brand.white} />
                : <Text style={s.btnText}>{isSuccess ? '✓  Verified' : 'Verify OTP'}</Text>}
            </LinearGradient>
          </Pressable>

          {/* Timer / Resend */}
          <View style={s.resendRow}>
            {timer > 0 ? (
              <View style={s.timerWrap}>
                <Text style={s.timerLabel}>Resend OTP in </Text>
                <Text style={s.timerCount}>{timerLabel}</Text>
              </View>
            ) : (
              <Pressable onPress={handleResend} disabled={resending} hitSlop={8}>
                {resending
                  ? <ActivityIndicator size="small" color="#2563EB" />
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
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  decorLine: { marginTop: 12, width: 40, height: 3, borderRadius: Radius.full, backgroundColor: '#7C3AED' },

  card: {
    backgroundColor: Brand.white, borderRadius: Radius.xl,
    padding: Spacing.xl, ...Shadow.card,
  },
  heading: { ...Typography.h1, color: Brand.textPrimary, marginBottom: 8 },
  subheading: { ...Typography.body, color: Brand.textSecondary, marginBottom: 28, lineHeight: 24 },
  phoneHighlight: { color: Brand.textPrimary, fontWeight: '700' },

  // OTP
  otpContainer: { position: 'relative', marginBottom: 16 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between' },
  otpBox: {
    width: BOX_SIZE, height: BOX_SIZE + 10,
    borderRadius: Radius.md, borderWidth: 1.5,
    borderColor: Brand.border, backgroundColor: Brand.offWhite,
    alignItems: 'center', justifyContent: 'center',
  },
  otpBoxFocused: { borderColor: '#2563EB', backgroundColor: Brand.white, ...Shadow.sm },
  otpBoxFilled: { borderColor: '#7C3AED', backgroundColor: Brand.white },
  otpBoxError: { borderColor: Brand.error, backgroundColor: Brand.errorSoft },
  otpBoxSuccess: { borderColor: Brand.success, backgroundColor: Brand.successSoft },
  otpDigit: { fontSize: 22, fontWeight: '700', color: Brand.textPrimary },
  otpDigitError: { color: Brand.error },
  otpDigitSuccess: { color: Brand.success },
  otpDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Brand.border },

  hiddenInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  hiddenInput: { width: BOX_SIZE, height: BOX_SIZE + 10, opacity: 0 },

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
  btn: { paddingVertical: 16, alignItems: 'center', borderRadius: Radius.full },
  btnText: { color: Brand.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  resendRow: { alignItems: 'center', marginTop: 20 },
  timerWrap: { flexDirection: 'row', alignItems: 'center' },
  timerLabel: { ...Typography.small, color: Brand.textMuted },
  timerCount: { ...Typography.smallMedium, color: '#2563EB', fontWeight: '700' },
  resendLink: { ...Typography.bodyMedium, color: '#2563EB', fontWeight: '700' },

  securityNote: {
    marginTop: 20, paddingVertical: 10, paddingHorizontal: 14,
    backgroundColor: Brand.surface, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Brand.borderLight,
  },
  securityText: { ...Typography.caption, color: Brand.textSecondary, textAlign: 'center', lineHeight: 18 },
});
