import { useAuth, isValidIndianNumber } from '@/context/AuthContext';
import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

function IndiaFlag() {
  return (
    <Svg width={22} height={16} viewBox="0 0 22 16" style={{ borderRadius: 2 }}>
      <Rect width={22} height={5.33} y={0} fill="#FF9933" />
      <Rect width={22} height={5.33} y={5.33} fill="#FFFFFF" />
      <Rect width={22} height={5.33} y={10.67} fill="#138808" />
    </Svg>
  );
}

function UserIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
        stroke={Brand.textMuted} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
        stroke={Brand.textMuted} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function MobileIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="2" width="14" height="20" rx="2" ry="2"
        stroke={Brand.textMuted} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 18h.01" stroke={Brand.textMuted} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export const RegisterScreen = memo(function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { register, sendOtp } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [nameFocused, setNameFocused] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);

  const isPhoneValid = isValidIndianNumber(phone);

  const handlePhoneChange = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
    setErrors((e) => ({ ...e, phone: undefined }));
  }, []);

  const validate = useCallback(() => {
    const e: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) e.name = 'Enter your full name';
    if (!isPhoneValid) e.phone = 'Enter a valid 10-digit Indian mobile number';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [name, isPhoneValid]);

  const handleRegister = useCallback(async () => {
    if (!validate()) return;
    setLoading(true);
    await register(name.trim(), phone.trim());
    await sendOtp(phone.trim(), true);
    setLoading(false);
    router.push('/otp' as any);
  }, [name, phone, register, sendOtp, validate, router]);

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.offWhite} />
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600).springify()} style={s.hero}>
          <LinearGradient
            colors={['#7C3AED', '#2563EB']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.logoGrad}>
            <Text style={s.logoLetter}>M</Text>
          </LinearGradient>
          <Text style={s.brand}>Mubryx</Text>
          <Text style={s.tagline}>Home Services, Simplified</Text>
          <View style={s.decorLine} />
        </Animated.View>

        {/* Card */}
        <Animated.View entering={FadeInUp.delay(200).duration(600).springify()} style={s.card}>
          <Text style={s.heading}>Create Your Account</Text>
          <Text style={s.subheading}>Join Mubryx and get started</Text>

          {/* Full Name */}
          <View style={s.fieldGroup}>
            <View style={s.fieldLabelRow}>
              <UserIcon />
              <Text style={s.labelText}>Full Name</Text>
            </View>
            <View style={[s.inputWrap, nameFocused && s.inputWrapFocused, !!errors.name && s.inputWrapError]}>
              <TextInput
                style={s.input}
                placeholder="Enter your full name"
                placeholderTextColor={Brand.textMuted}
                value={name}
                onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: undefined })); }}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>
            {!!errors.name && <Text style={s.errorText}>{errors.name}</Text>}
          </View>

          {/* Mobile Number */}
          <View style={[s.fieldGroup, { marginTop: 16 }]}>
            <View style={s.fieldLabelRow}>
              <MobileIcon />
              <Text style={s.labelText}>Mobile Number</Text>
            </View>
            <View style={[s.inputRow, phoneFocused && s.inputRowFocused, !!errors.phone && s.inputRowError]}>
              <View style={s.prefixWrap}>
                <IndiaFlag />
                <Text style={s.prefixText}>+91</Text>
              </View>
              <View style={s.dividerV} />
              <TextInput
                style={s.input}
                placeholder="Enter 10-digit number"
                placeholderTextColor={Brand.textMuted}
                keyboardType="number-pad"
                value={phone}
                onChangeText={handlePhoneChange}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
                maxLength={10}
                returnKeyType="done"
                onSubmitEditing={handleRegister}
              />
              {phone.length === 10 && isPhoneValid && (
                <View style={s.validDot} />
              )}
            </View>
            {!!errors.phone
              ? <Text style={s.errorText}>{errors.phone}</Text>
              : <Text style={s.helperText}>India (+91) only · 10-digit number</Text>}
          </View>

          {/* Register button */}
          <Pressable
            onPress={handleRegister}
            disabled={loading}
            style={s.btnWrap}>
            <LinearGradient
              colors={['#7C3AED', '#2563EB']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={s.btn}>
              {loading
                ? <ActivityIndicator color={Brand.white} />
                : <Text style={s.btnText}>Create Account</Text>}
            </LinearGradient>
          </Pressable>

          <View style={s.footer}>
            <Text style={s.footerText}>Already have an account? </Text>
            <Pressable onPress={() => router.replace('/login' as any)} hitSlop={8}>
              <Text style={s.footerLink}>Login</Text>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(600).springify()} style={s.notice}>
          <Text style={s.noticeText}>🇮🇳  Available in India only</Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
});

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.offWhite },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.screen },

  hero: { alignItems: 'center', marginBottom: 28 },
  logoGrad: {
    width: 76, height: 76, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14, ...Shadow.lg,
  },
  logoLetter: { color: Brand.white, fontSize: 40, fontWeight: '800', letterSpacing: -1 },
  brand: { fontSize: 30, fontWeight: '800', color: Brand.textPrimary, letterSpacing: -0.5 },
  tagline: { ...Typography.small, color: Brand.textSecondary, marginTop: 4, letterSpacing: 0.2 },
  decorLine: { marginTop: 12, width: 40, height: 3, borderRadius: Radius.full, backgroundColor: '#7C3AED' },

  card: {
    backgroundColor: Brand.white, borderRadius: Radius.xl,
    padding: Spacing.xl, ...Shadow.card,
  },
  heading: { ...Typography.h1, color: Brand.textPrimary, marginBottom: 6 },
  subheading: { ...Typography.body, color: Brand.textSecondary, marginBottom: 24 },

  fieldGroup: {},
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  labelText: { ...Typography.smallMedium, color: Brand.textSecondary, fontWeight: '600' },

  inputWrap: {
    borderWidth: 1.5, borderColor: Brand.border,
    borderRadius: Radius.md, backgroundColor: Brand.white,
    overflow: 'hidden', marginBottom: 6,
  },
  inputWrapFocused: { borderColor: '#2563EB' },
  inputWrapError: { borderColor: Brand.error },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: Brand.border,
    borderRadius: Radius.md, backgroundColor: Brand.white,
    overflow: 'hidden', marginBottom: 6,
  },
  inputRowFocused: { borderColor: '#2563EB' },
  inputRowError: { borderColor: Brand.error },

  prefixWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 14,
    backgroundColor: Brand.surface,
  },
  prefixText: { ...Typography.bodyMedium, color: Brand.textPrimary, fontWeight: '700' },
  dividerV: { width: 1, height: 24, backgroundColor: Brand.border },
  input: {
    flex: 1, paddingHorizontal: 12, paddingVertical: 14,
    ...Typography.body, color: Brand.textPrimary,
  },
  validDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Brand.success, marginRight: 14,
  },

  errorText: { ...Typography.caption, color: Brand.error, marginLeft: 2 },
  helperText: { ...Typography.caption, color: Brand.textMuted, marginLeft: 2 },

  btnWrap: { marginTop: 24, borderRadius: Radius.full, overflow: 'hidden', ...Shadow.md },
  btn: { paddingVertical: 16, alignItems: 'center', borderRadius: Radius.full },
  btnText: { color: Brand.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  footerText: { ...Typography.body, color: Brand.textSecondary },
  footerLink: { ...Typography.body, color: '#2563EB', fontWeight: '700' },

  notice: {
    marginTop: 20, alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: Brand.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Brand.borderLight,
  },
  noticeText: { ...Typography.caption, color: Brand.textSecondary },
});
