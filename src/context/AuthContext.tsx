import { Storage } from '@/services/storage';
import { authService, AuthTokens, BackendUser } from '@/services/authService';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AUTH_USER_KEY = 'mubryx_auth_user';
const ACCESS_TOKEN_KEY = 'mubryx_access_token';
const REFRESH_TOKEN_KEY = 'mubryx_refresh_token';

export interface AuthUser {
  id?: string;
  name: string;
  phone: string; // 10 digits, no prefix
  email?: string | null;
  avatar?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  pendingPhone: string;
  devOtp: string | null;
  sendOtp: (phone: string) => Promise<{ ok: boolean; devOtp?: string; error?: string }>;
  verifyOtp: (otp: string, fullName?: string) => Promise<{ ok: boolean; isNewUser?: boolean; error?: string }>;
  completeRegistration: (name: string) => Promise<{ ok: boolean; error?: string }>;
  googleLogin: (idToken: string) => Promise<{ ok: boolean; error?: string }>;
  appleLogin: (identityToken: string, fullName?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Validates a 10-digit Indian mobile number (starts with 6–9). */
export function isValidIndianNumber(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim());
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]                 = useState<AuthUser | null>(null);
  const [tokens, setTokens]             = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading]       = useState(true);
  const [pendingPhone, setPendingPhone] = useState('');
  const [devOtp, setDevOtp]             = useState<string | null>(null);
  const lastOtp = useRef<string>('');

  // ── Load stored session on startup ─────────────────────────────────────────
  useEffect(() => {
    async function loadSession() {
      try {
        const [rawUser, accessToken, refreshToken] = await Promise.all([
          Storage.getItem(AUTH_USER_KEY),
          Storage.getItem(ACCESS_TOKEN_KEY),
          Storage.getItem(REFRESH_TOKEN_KEY),
        ]);

        if (rawUser && accessToken) {
          const parsedUser: AuthUser = JSON.parse(rawUser);
          setUser(parsedUser);
          if (refreshToken) {
            setTokens({ accessToken, refreshToken });
          }
        }
      } catch {
        /* ignore storage load errors */
      } finally {
        setIsLoading(false);
      }
    }
    loadSession();
  }, []);

  // ── Helper to save user & tokens locally ─────────────────────────────────
  const saveSession = useCallback(async (bUser: BackendUser, tokenData: AuthTokens) => {
    const authUser: AuthUser = {
      id: bUser.id,
      name: bUser.fullName || 'User',
      phone: bUser.phone,
      email: bUser.email,
      avatar: bUser.avatar,
    };
    setUser(authUser);
    setTokens(tokenData);

    await Promise.all([
      Storage.setItem(AUTH_USER_KEY, JSON.stringify(authUser)),
      Storage.setItem(ACCESS_TOKEN_KEY, tokenData.accessToken),
      Storage.setItem(REFRESH_TOKEN_KEY, tokenData.refreshToken),
    ]);
  }, []);

  // ── sendOtp ───────────────────────────────────────────────────────────────
  const sendOtp = useCallback(async (
    phone: string,
  ): Promise<{ ok: boolean; devOtp?: string; error?: string }> => {
    const cleanPhone = phone.trim();
    if (!isValidIndianNumber(cleanPhone)) {
      return { ok: false, error: 'Enter a valid 10-digit Indian mobile number.' };
    }

    setPendingPhone(cleanPhone);
    setDevOtp(null);

    const res = await authService.sendOtp(cleanPhone);
    if (!res.ok) {
      return { ok: false, error: res.error || 'Failed to send OTP.' };
    }

    if (res.data?.devOtp) {
      setDevOtp(res.data.devOtp);
    }

    return { ok: true, devOtp: res.data?.devOtp };
  }, []);

  // ── verifyOtp ─────────────────────────────────────────────────────────────
  const verifyOtp = useCallback(async (
    otp: string,
    fullName?: string
  ): Promise<{ ok: boolean; isNewUser?: boolean; error?: string }> => {
    if (!pendingPhone) {
      return { ok: false, error: 'No active OTP session. Please enter your phone number again.' };
    }
    if (!/^\d{6}$/.test(otp)) {
      return { ok: false, error: 'Invalid OTP format. Must be 6 digits.' };
    }

    lastOtp.current = otp;

    const res = await authService.verifyOtp(pendingPhone, otp, fullName);
    if (!res.ok) {
      return { ok: false, error: res.error || 'OTP verification failed.' };
    }

    const authPayload = (res.data as any)?.data || res.data;
    const bUser = authPayload?.user;
    const accessToken = authPayload?.accessToken;
    const refreshToken = authPayload?.refreshToken;

    if (!bUser) {
      return { ok: false, error: 'User profile missing from verification response.' };
    }

    // Check if default placeholder user name was returned
    const isNew = !bUser.fullName || bUser.fullName === 'User' || bUser.fullName.trim() === '';

    await saveSession(bUser, { accessToken, refreshToken });

    return { ok: true, isNewUser: isNew };
  }, [pendingPhone, saveSession]);

  // ── completeRegistration ──────────────────────────────────────────────────
  const completeRegistration = useCallback(async (name: string): Promise<{ ok: boolean; error?: string }> => {
    const trimmedName = name.trim();
    if (!trimmedName) return { ok: false, error: 'Name cannot be empty.' };

    // 1. Update user profile via active access token session if available
    if (tokens?.accessToken) {
      const res = await authService.updateProfile(tokens.accessToken, { fullName: trimmedName });
      if (res.ok && res.data) {
        const updatedUser = (res.data as any)?.data || res.data;
        await saveSession(updatedUser, tokens);
        return { ok: true };
      }
    }

    // 2. Re-verify/register via OTP if pending phone session exists
    if (pendingPhone && lastOtp.current) {
      const res = await authService.verifyOtp(pendingPhone, lastOtp.current, trimmedName);
      if (res.ok) {
        const authPayload = (res.data as any)?.data || res.data;
        if (authPayload?.user) {
          await saveSession(authPayload.user, {
            accessToken: authPayload.accessToken,
            refreshToken: authPayload.refreshToken,
          });
        }
        return { ok: true };
      }
    }

    // 3. Fallback: local user state update
    if (user) {
      const updated = { ...user, name: trimmedName, fullName: trimmedName };
      setUser(updated);
      await Storage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
      return { ok: true };
    }

    return { ok: false, error: 'Registration session expired.' };
  }, [pendingPhone, tokens, user, saveSession]);

  // ── googleLogin ───────────────────────────────────────────────────────────
  const googleLogin = useCallback(async (idToken: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await authService.googleLogin(idToken);
    if (!res.ok) return { ok: false, error: res.error || 'Google login failed.' };
    const authPayload = (res.data as any)?.data || res.data;
    if (authPayload?.user) {
      await saveSession(authPayload.user, { accessToken: authPayload.accessToken, refreshToken: authPayload.refreshToken });
    }
    return { ok: true };
  }, [saveSession]);

  // ── appleLogin ────────────────────────────────────────────────────────────
  const appleLogin = useCallback(async (identityToken: string, fullName?: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await authService.appleLogin(identityToken, fullName);
    if (!res.ok) return { ok: false, error: res.error || 'Apple login failed.' };
    const authPayload = (res.data as any)?.data || res.data;
    if (authPayload?.user) {
      await saveSession(authPayload.user, { accessToken: authPayload.accessToken, refreshToken: authPayload.refreshToken });
    }
    return { ok: true };
  }, [saveSession]);

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    if (tokens?.accessToken) {
      try {
        await authService.logout(tokens.accessToken);
      } catch {
        /* ignore backend logout errors */
      }
    }
    await Promise.all([
      Storage.removeItem(AUTH_USER_KEY),
      Storage.removeItem(ACCESS_TOKEN_KEY),
      Storage.removeItem(REFRESH_TOKEN_KEY),
    ]);
    setPendingPhone('');
    setDevOtp(null);
    setUser(null);
    setTokens(null);
  }, [tokens]);

  const value = useMemo(
    () => ({
      user,
      tokens,
      isLoading,
      pendingPhone,
      devOtp,
      sendOtp,
      verifyOtp,
      completeRegistration,
      googleLogin,
      appleLogin,
      logout,
    }),
    [user, tokens, isLoading, pendingPhone, devOtp, sendOtp, verifyOtp, completeRegistration, googleLogin, appleLogin, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

