import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { APP_CONFIG } from '@/utils/constants/app';
import { useAdminLogin } from './useAdminLogin';
import { greetingFor, LOGIN_PANEL_ID, loginTabId } from './admin-auth.utils';
import type { SignInMethod } from './admin-auth.types';
import { ErrorNotice } from './components/ErrorNotice';
import { ModeSwitch } from './components/ModeSwitch';
import { OtpForm } from './components/OtpForm';
import { PasswordForm } from './components/PasswordForm';
import { SuccessView } from './components/SuccessView';
import { TextButton } from './components/buttons';

/** /admin/login - password login, WhatsApp OTP login and forgot password. */
const AdminLoginPage = () => {
  const login = useAdminLogin();
  const navigate = useNavigate();
  // Worked out once, so it does not change while the page is open.
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const resetting = login.mode === 'forgot';
  const method: SignInMethod = login.mode === 'otp' ? 'otp' : 'password';

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 px-4 py-10 dark:from-gray-950 dark:via-gray-900 dark:to-slate-900">
      <Backdrop />

      <div className="relative w-full max-w-[400px]">
        <header className="mb-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-500">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg shadow-blue-600/20">
              <BookOpen aria-hidden="true" className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">{APP_CONFIG.NAME}</span>
          </div>
          {/* Keyed, so the heading fades in again when it changes. */}
          <div key={resetting ? 'reset' : 'hello'} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {resetting ? (
                'Reset your password'
              ) : (
                <>
                  {greeting}{' '}
                  <span aria-hidden="true" className="inline-block origin-[70%_70%] motion-safe:animate-auth-wave">
                    👋
                  </span>
                </>
              )}
            </h1>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              {resetting ? "We'll send a code to your WhatsApp to confirm it's you." : 'Sign in to the hiring admin'}
            </p>
          </div>
        </header>

        <section className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-soft-xl backdrop-blur-xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-both motion-safe:delay-100 motion-safe:duration-500 sm:p-8 dark:border-white/10 dark:bg-gray-900/70">
          {login.welcome ? (
            <SuccessView {...login.welcome} />
          ) : (
            <>
              {!resetting && <ModeSwitch value={method} disabled={login.isLoading} onChange={login.selectMethod} />}
              <div
                id={resetting ? undefined : LOGIN_PANEL_ID}
                role={resetting ? undefined : 'tabpanel'}
                aria-labelledby={resetting ? undefined : loginTabId(method)}
              >
                {login.error && <ErrorNotice key={login.errorCount} message={login.error} onDismiss={login.clearError} />}
                {/* Keyed, so each form / step fades in when it opens. */}
                <div
                  key={`${login.mode}:${login.step}`}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300"
                >
                  {login.mode === 'password' ? (
                    <PasswordForm
                      initialEmail={login.email}
                      isLoading={login.isLoading}
                      autoFocus={login.autoFocus}
                      onEmailChange={login.updateEmail}
                      onSubmit={login.loginWithPassword}
                      onForgotPassword={login.openForgotPassword}
                    />
                  ) : (
                    <OtpForm
                      mode={login.mode}
                      step={login.step}
                      email={login.email}
                      sentTo={login.sentTo}
                      isLoading={login.isLoading}
                      autoFocus={login.autoFocus}
                      codeRejections={login.codeRejections}
                      onEmailChange={login.updateEmail}
                      onSendOtp={login.requestOtp}
                      onResendOtp={login.resendOtp}
                      onVerify={login.verifyCode}
                      onEditEmail={login.editEmail}
                    />
                  )}
                </div>
              </div>
              {resetting && (
                <div className="mt-6 text-center">
                  <TextButton
                    onClick={login.backToSignIn}
                    disabled={login.isLoading}
                    className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Back to sign in
                  </TextButton>
                </div>
              )}
            </>
          )}
        </section>

        <div className="mt-6 text-center motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:delay-300 motion-safe:duration-500">
          <TextButton
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 font-normal text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </TextButton>
        </div>
      </div>
    </main>
  );
};

/** Two soft, blurred colour blobs drifting slowly behind the card. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-bambinos-blue/25 blur-3xl motion-safe:animate-auth-float dark:bg-bambinos-blue/20" />
      <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl motion-safe:animate-auth-float motion-safe:[animation-delay:-8s] dark:bg-violet-500/15" />
    </div>
  );
}

export default AdminLoginPage;
