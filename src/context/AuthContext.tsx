import { Storage } from '@/services/storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AUTH_KEY = 'mubryx_auth_user';
const OTP_TTL_MS = 60_000;

export interface AuthUser {
  name: string;
  phone: string; // stored as "XXXXXXXXXX" (10 digits, no prefix)
}

interface OtpSession {
  phone: string;
  expiresAt: number;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  pendingPhone: string; // 10-digit number, no prefix
  sendOtp: (phone: string) => Promise<{ ok: boolean; error?: string }>;
  verifyOtp: (otp: string) => Promise<{ ok: boolean; isNewUser?: boolean; error?: string }>;
  completeRegistration: (name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Validates a 10-digit Indian mobile number (starts with 6–9). */
export function isValidIndianNumber(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim());
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]           = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPhone, setPendingPhone] = useState('');
  const otpSession = useRef<OtpSession | null>(null);

  useEffect(() => {
    Storage.getItem(AUTH_KEY).then((raw) => {
      if (raw) {
        try { setUser(JSON.parse(raw)); } catch { /* ignore */ }
      }
      setIsLoading(false);
    });
  }, []);

  // ── sendOtp ───────────────────────────────────────────────────────────────
  // No longer checks for existing account — any valid Indian number can request OTP.
  // New users will be prompted for their name after OTP verification.
  const sendOtp = useCallback(async (
    phone: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isValidIndianNumber(phone)) {
      return { ok: false, error: 'Enter a valid 10-digit Indian mobile number.' };
    }
    // TODO: Integrate SMS gateway (MSG91 / Twilio / Firebase Auth) here.
    otpSession.current = { phone, expiresAt: Date.now() + OTP_TTL_MS };
    setPendingPhone(phone);
    return { ok: true };
  }, []);

  // ── verifyOtp ─────────────────────────────────────────────────────────────
  // Returns isNewUser = true when no account exists for this phone.
  // The caller is responsible for showing the name-collection sheet in that case.
  const verifyOtp = useCallback(async (
    otp: string,
  ): Promise<{ ok: boolean; isNewUser?: boolean; error?: string }> => {
    const session = otpSession.current;
    if (!session) return { ok: false, error: 'No active OTP session. Please request a new OTP.' };
    if (Date.now() > session.expiresAt) {
      otpSession.current = null;
      return { ok: false, error: 'OTP has expired. Please request a new OTP.' };
    }
    if (!/^\d{6}$/.test(otp)) return { ok: false, error: 'Invalid OTP. Please try again.' };

    // TODO: Send otp + session.phone to your SMS gateway verification endpoint.

    const raw = await Storage.getItem(AUTH_KEY);
    if (raw) {
      // Returning user — log them in immediately
      const stored: AuthUser = JSON.parse(raw);
      if (stored.phone === session.phone) {
        await Storage.setItem(AUTH_KEY, JSON.stringify(stored));
        setUser(stored);
        otpSession.current = null;
        return { ok: true, isNewUser: false };
      }
    }

    // New user — OTP verified but account not created yet.
    // pendingPhone is already set; caller will call completeRegistration(name).
    otpSession.current = null;
    return { ok: true, isNewUser: true };
  }, []);

  // ── completeRegistration ──────────────────────────────────────────────────
  // Called after name is collected from the bottom sheet.
  const completeRegistration = useCallback(async (name: string) => {
    const newUser: AuthUser = { name: name.trim(), phone: pendingPhone };
    await Storage.setItem(AUTH_KEY, JSON.stringify(newUser));
    setUser(newUser);
  }, [pendingPhone]);

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    await Storage.removeItem(AUTH_KEY);
    otpSession.current = null;
    setPendingPhone('');
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, pendingPhone, sendOtp, verifyOtp, completeRegistration, logout }),
    [user, isLoading, pendingPhone, sendOtp, verifyOtp, completeRegistration, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
