// Form rules and starting values for the admin login page.
import * as Yup from 'yup';
import { VALIDATION_ERROR_MESSAGES } from '@/utils/yup/errorMessages';
import type { OtpCodeValues, OtpEmailValues, PasswordLoginValues } from './admin-auth.types';

// Same domains as before, but matched in any letter case: addresses are often
// shared as e.g. "Sabreena@Bambinos.live". The backend lower-cases them anyway.
const ALLOWED_EMAIL = /^[a-z0-9._%+-]+@(bambinos\.live|gmail\.com|yahoo\.com)$/i;

// The backend accepts a new password of 8 to 64 characters.
// (Exported for the checklist under the new-password fields.)
export const NEW_PASSWORD_MIN = 8;
const NEW_PASSWORD_MAX = 64;

const OTP_MESSAGE = 'Enter the 6-digit code from WhatsApp';

const email = Yup.string()
  .trim()
  .required(VALIDATION_ERROR_MESSAGES.EMAIL.REQUIRED)
  .email(VALIDATION_ERROR_MESSAGES.EMAIL.INVALID)
  .matches(ALLOWED_EMAIL, 'Email must be from bambinos.live, gmail.com or yahoo.com domain');

const otp = Yup.string().required(OTP_MESSAGE).matches(/^\d{6}$/, OTP_MESSAGE);

export const passwordLoginSchema = Yup.object({
  email,
  password: Yup.string().required(VALIDATION_ERROR_MESSAGES.PASSWORD.REQUIRED),
});

export const otpEmailSchema = Yup.object({ email });

/** WhatsApp OTP login: only the code. */
export const otpLoginSchema = Yup.object({ otp });

/** Forgot password: the code plus the new password, typed twice. */
export const resetPasswordSchema = Yup.object({
  otp,
  newPassword: Yup.string()
    .required('Please choose a new password')
    .min(NEW_PASSWORD_MIN, VALIDATION_ERROR_MESSAGES.PASSWORD.MIN_LENGTH)
    .max(NEW_PASSWORD_MAX, `Password must be at most ${NEW_PASSWORD_MAX} characters`),
  confirmPassword: Yup.string()
    .required('Please type the new password again')
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match'),
});

export const passwordLoginInitialValues = (email = ''): PasswordLoginValues => ({ email, password: '' });

export const otpEmailInitialValues = (email = ''): OtpEmailValues => ({ email });

export const otpCodeInitialValues: OtpCodeValues = { otp: '', newPassword: '', confirmPassword: '' };
