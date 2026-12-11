// Types for the admin login page: password, WhatsApp OTP and forgot password.
import type { AdminRole } from '@/types/auth';

/** Which form the login card shows. */
export type LoginMode = 'password' | 'otp' | 'forgot';

/** The two sign-in tabs (forgot password is reached from the password form). */
export type SignInMethod = Exclude<LoginMode, 'forgot'>;

/** Shown for a moment after signing in, before the dashboard opens. */
export interface Welcome {
  /** First name for "Welcome back, …!"; '' when there is no clear one. */
  name: string;
  /** True after forgot password, where a new password was just saved. */
  passwordSaved: boolean;
}

/** The WhatsApp flows (OTP login and forgot password) have two steps. */
export type OtpStep = 'email' | 'code';

/** A signed-in admin, as the backend returns it (same shape as the password login). */
export interface AdminSession {
  token: string;
  admin: {
    email: string;
    role: AdminRole;
  };
}

/** Response of POST /api/auth/admin/send-otp */
export interface SendOtpResponse {
  success: boolean;
  message: string;
  /** Masked WhatsApp number the code went to, e.g. "••••••3210". */
  sentTo: string;
  expiresInMinutes: number;
}

/** Response of POST /api/auth/admin/verify-otp */
export interface VerifyOtpResponse extends AdminSession {
  success: boolean;
  message: string;
}

/** Error body of every /api/auth/admin endpoint. */
export interface AdminAuthErrorBody {
  success: false;
  message?: string;
  error?: string;
}

export interface PasswordLoginValues {
  email: string;
  password: string;
}

export interface OtpEmailValues {
  email: string;
}

/** newPassword and confirmPassword are only used in the forgot-password flow. */
export interface OtpCodeValues {
  otp: string;
  newPassword: string;
  confirmPassword: string;
}
