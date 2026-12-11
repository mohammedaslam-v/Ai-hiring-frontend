// API calls for the WhatsApp OTP login and forgot password.
// (Password login still goes through AuthContext.signIn -> services/auth.service.ts.)
import axios from 'axios';
import axiosInstance from '@/services/instance';
import type { AdminAuthErrorBody, SendOtpResponse, VerifyOtpResponse } from './admin-auth.types';

const BASE_URL = '/api/auth/admin';

/** Emails are stored in lower case. */
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Ask the backend to send a 6-digit code to the WhatsApp number saved for this email. */
export async function sendOtp(email: string): Promise<SendOtpResponse> {
  const { data } = await axiosInstance.post<SendOtpResponse>(`${BASE_URL}/send-otp`, {
    email: normalizeEmail(email),
  });
  return data;
}

/**
 * Check the code and start a session. With a new password (forgot password)
 * the backend also saves it, in the same step.
 */
export async function verifyOtp(email: string, otp: string, newPassword?: string): Promise<VerifyOtpResponse> {
  const { data } = await axiosInstance.post<VerifyOtpResponse>(`${BASE_URL}/verify-otp`, {
    email: normalizeEmail(email),
    otp,
    ...(newPassword ? { newPassword } : {}),
  });
  return data;
}

/**
 * True when the server looked at the code and refused it (wrong, expired, too
 * many tries). False when it could not be reached or failed itself: the typed
 * code may still be good then, so it is kept.
 */
export function codeWasRefused(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response !== undefined && error.response.status < 500;
}

/** What to show for a failed call: the backend's own message when it sent one. */
export function errorMessageOf(error: unknown, fallback: string): string {
  if (axios.isAxiosError<AdminAuthErrorBody>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
    if (!error.response) return "Couldn't reach the server. Please check your internet connection and try again.";
  }
  return fallback;
}
