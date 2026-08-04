import { apiFetch, ApiResponse } from './apiClient';

export interface BackendUser {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  role?: string;
  avatar?: string | null;
  isPhoneVerified?: boolean;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: BackendUser;
}

export interface SendOtpResponse {
  message: string;
  phone: string;
  devOtp?: string;
}

export const authService = {
  /**
   * Request 6-digit SMS OTP to be sent to a 10-digit mobile number
   */
  async sendOtp(phone: string): Promise<ApiResponse<SendOtpResponse>> {
    return apiFetch<SendOtpResponse>('v1/auth/send-otp', {
      method: 'POST',
      body: { phone },
    });
  },

  /**
   * Verify 6-digit OTP code and sign in or create user
   */
  async verifyOtp(phone: string, code: string, fullName?: string): Promise<ApiResponse<AuthResponse>> {
    return apiFetch<AuthResponse>('v1/auth/verify-otp', {
      method: 'POST',
      body: { phone, code, fullName },
    });
  },

  /**
   * Register a new user account with full name and phone
   */
  async register(fullName: string, phone: string, email?: string): Promise<ApiResponse<AuthResponse>> {
    return apiFetch<AuthResponse>('v1/auth/register', {
      method: 'POST',
      body: { fullName, phone, email },
    });
  },

  /**
   * Authenticate via Google OAuth ID token
   */
  async googleLogin(idToken: string): Promise<ApiResponse<AuthResponse>> {
    return apiFetch<AuthResponse>('v1/auth/google', {
      method: 'POST',
      body: { idToken },
    });
  },

  /**
   * Authenticate via Apple Sign-In identity token
   */
  async appleLogin(identityToken: string, fullName?: string): Promise<ApiResponse<AuthResponse>> {
    return apiFetch<AuthResponse>('v1/auth/apple', {
      method: 'POST',
      body: { identityToken, fullName },
    });
  },

  /**
   * Log out user and revoke refresh token
   */
  async logout(accessToken: string): Promise<ApiResponse<{ message: string }>> {
    return apiFetch<{ message: string }>('v1/auth/logout', {
      method: 'POST',
      token: accessToken,
    });
  },

  /**
   * Rotate access & refresh tokens
   */
  async refreshTokens(refreshToken: string): Promise<ApiResponse<AuthTokens>> {
    return apiFetch<AuthTokens>('v1/auth/refresh', {
      method: 'POST',
      token: refreshToken,
    });
  },

  /**
   * Update current user profile attributes (e.g. fullName)
   */
  async updateProfile(accessToken: string, data: { fullName?: string; email?: string; avatar?: string }): Promise<ApiResponse<BackendUser>> {
    return apiFetch<BackendUser>('v1/users/me', {
      method: 'PATCH',
      token: accessToken,
      body: data,
    });
  },
};
