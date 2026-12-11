import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/utils/constants/navigation';
import { codeWasRefused, errorMessageOf, normalizeEmail, sendOtp, verifyOtp } from './admin-auth.service';
import { firstNameFromEmail, readRememberedEmail, rememberEmail } from './admin-auth.utils';
import type { LoginMode, OtpCodeValues, OtpStep, PasswordLoginValues, SignInMethod, Welcome } from './admin-auth.types';

// How long the welcome stays on screen before the dashboard opens.
const OPEN_DASHBOARD_AFTER_MS = 900;

/**
 * State and actions of the admin login page: password login, WhatsApp OTP login
 * and forgot password (a WhatsApp OTP plus a new password).
 */
export function useAdminLogin() {
  const [mode, setMode] = useState<LoginMode>('password');
  const [step, setStep] = useState<OtpStep>('email');
  // The email typed so far (carried across the tabs); once a code is sent, the
  // email it was sent for. Starts with the email that last signed in here.
  const [email, setEmail] = useState(readRememberedEmail);
  // Masked WhatsApp number the code was sent to, e.g. "••••••3210".
  const [sentTo, setSentTo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // Goes up with every failure, so the alert is re-created: it shakes and is read out again.
  const [errorCount, setErrorCount] = useState(0);
  // Goes up each time the server refuses a code, so the code boxes empty out.
  const [codeRejections, setCodeRejections] = useState(0);
  // False right after a tab switch, so the cursor stays on the tabs.
  const [autoFocus, setAutoFocus] = useState(true);
  const [welcome, setWelcome] = useState<Welcome | null>(null);
  const navigate = useNavigate();
  const { signIn, startSession } = useAuth();

  // Signed in: show the welcome for a moment, then open the dashboard.
  useEffect(() => {
    if (!welcome) return undefined;
    const timer = window.setTimeout(() => navigate(ROUTES.ADMIN.DASHBOARD), OPEN_DASHBOARD_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [welcome, navigate]);

  const fail = (message: string) => {
    setError(message);
    setErrorCount((count) => count + 1);
  };

  const finish = (signedInEmail: string, passwordSaved: boolean) => {
    rememberEmail(signedInEmail);
    setWelcome({ name: firstNameFromEmail(signedInEmail), passwordSaved });
  };

  const goTo = (next: LoginMode, focusFirstField: boolean) => {
    setMode(next);
    setStep('email');
    setSentTo('');
    setError('');
    setAutoFocus(focusFirstField);
  };

  /** The Password / WhatsApp OTP tabs. */
  const selectMethod = (method: SignInMethod) => {
    if (method !== mode) goTo(method, false);
  };

  const openForgotPassword = () => goTo('forgot', true);

  const backToSignIn = () => goTo('password', true);

  /** The forms report the email as it is typed, so it carries over between the tabs. */
  const updateEmail = useCallback((typed: string) => setEmail(typed.trim()), []);

  const loginWithPassword = async ({ email: typedEmail, password }: PasswordLoginValues) => {
    const signInEmail = normalizeEmail(typedEmail);
    setError('');
    setIsLoading(true);
    try {
      const result = await signIn(signInEmail, password);
      if (result.success) {
        finish(signInEmail, false);
      } else {
        fail(result.error || 'Login failed');
      }
    } catch {
      fail('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /** Send (or resend) a code on WhatsApp. Returns true once it was sent. */
  const requestOtp = async (typedEmail: string): Promise<boolean> => {
    setError('');
    setIsLoading(true);
    try {
      const result = await sendOtp(typedEmail);
      setEmail(normalizeEmail(typedEmail));
      setSentTo(result.sentTo);
      setStep('code');
      return true;
    } catch (err) {
      fail(errorMessageOf(err, "Couldn't send the OTP. Please try again."));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = () => requestOtp(email);

  /** Check the code; in forgot-password mode the new password is saved in the same call. */
  const verifyCode = async ({ otp, newPassword }: OtpCodeValues) => {
    const resetting = mode === 'forgot';
    setError('');
    setIsLoading(true);
    try {
      const session = await verifyOtp(email, otp, resetting ? newPassword : undefined);
      if (!session.token || !session.admin) {
        fail('Login failed. Please try again.');
        return;
      }
      startSession(session.token, session.admin);
      finish(email, resetting);
    } catch (err) {
      fail(errorMessageOf(err, 'Verification failed. Please try again.'));
      if (codeWasRefused(err)) setCodeRejections((count) => count + 1);
    } finally {
      setIsLoading(false);
    }
  };

  /** Back from the code step to the email step. */
  const editEmail = () => {
    setStep('email');
    setSentTo('');
    setError('');
    setAutoFocus(true);
  };

  const clearError = () => setError('');

  return {
    mode,
    step,
    email,
    sentTo,
    isLoading,
    error,
    errorCount,
    codeRejections,
    autoFocus,
    welcome,
    selectMethod,
    openForgotPassword,
    backToSignIn,
    updateEmail,
    loginWithPassword,
    requestOtp,
    resendOtp,
    verifyCode,
    editEmail,
    clearError,
  };
}
