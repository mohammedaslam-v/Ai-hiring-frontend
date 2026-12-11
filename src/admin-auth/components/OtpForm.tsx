import { useRef, type Ref } from 'react';
import { Formik, Form, useFormikContext } from 'formik';
import { Lock, Mail, MessageCircle } from 'lucide-react';
import { FORM_PLACEHOLDERS } from '@/utils/constants/form';
import {
  NEW_PASSWORD_MIN,
  otpCodeInitialValues,
  otpEmailInitialValues,
  otpEmailSchema,
  otpLoginSchema,
  resetPasswordSchema,
} from '../admin-auth.validation';
import type { OtpCodeValues, OtpStep } from '../admin-auth.types';
import { AuthField } from './AuthField';
import { OtpCodeInput } from './OtpCodeInput';
import { PasswordChecklist } from './PasswordChecklist';
import { SubmitButton, TextButton } from './buttons';

interface OtpFormProps {
  /** 'forgot' also asks for a new password on the code step. */
  mode: 'otp' | 'forgot';
  step: OtpStep;
  /** The email typed so far; on the code step, the one the code was sent for. */
  email: string;
  /** Masked WhatsApp number the code went to, e.g. "••••••3210". */
  sentTo: string;
  isLoading: boolean;
  /** Put the cursor in the email field when the email step opens. */
  autoFocus: boolean;
  /** Goes up by one each time the server refuses a code. */
  codeRejections: number;
  onEmailChange: (email: string) => void;
  onSendOtp: (email: string) => Promise<boolean>;
  onResendOtp: () => Promise<boolean>;
  onVerify: (values: OtpCodeValues) => Promise<void>;
  onEditEmail: () => void;
}

/** WhatsApp OTP login and forgot password: step 1 the email, step 2 the code. */
export function OtpForm(props: OtpFormProps) {
  // Each step is its own form, so it always starts with fresh form state.
  return props.step === 'email' ? <EmailStep {...props} /> : <CodeStep {...props} />;
}

function EmailStep({ mode, email, isLoading, autoFocus, onEmailChange, onSendOtp }: OtpFormProps) {
  return (
    <Formik
      initialValues={otpEmailInitialValues(email)}
      validationSchema={otpEmailSchema}
      onSubmit={async (values) => {
        await onSendOtp(values.email);
      }}
    >
      <Form noValidate className="space-y-5">
        {mode === 'otp' && (
          <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            We&apos;ll send a 6-digit code to the WhatsApp number saved for your account.
          </p>
        )}
        <AuthField
          name="email"
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="username"
          placeholder={FORM_PLACEHOLDERS.ADMIN_EMAIL}
          autoFocus={autoFocus}
          onValueChange={onEmailChange}
        />
        <SubmitButton loading={isLoading} loadingText="Sending…" icon={<MessageCircle aria-hidden="true" className="h-4 w-4" />}>
          Send OTP on WhatsApp
        </SubmitButton>
      </Form>
    </Formik>
  );
}

function CodeStep({ mode, email, sentTo, isLoading, codeRejections, onResendOtp, onVerify, onEditEmail }: OtpFormProps) {
  const resetting = mode === 'forgot';
  const newPasswordRef = useRef<HTMLInputElement>(null);

  // Forgot password: once the code is in, move on to the new password (if it is still empty).
  const goToNewPassword = () => {
    const input = newPasswordRef.current;
    if (input && !input.value) input.focus();
  };

  return (
    <Formik
      initialValues={otpCodeInitialValues}
      validationSchema={resetting ? resetPasswordSchema : otpLoginSchema}
      onSubmit={onVerify}
    >
      <Form noValidate className="space-y-5">
        <SentTo sentTo={sentTo} email={email} disabled={isLoading} onChange={onEditEmail} />
        <OtpCodeInput
          disabled={isLoading}
          submitWhenFilled={!resetting}
          onFilled={goToNewPassword}
          rejections={codeRejections}
          onResend={onResendOtp}
        />
        {resetting && <NewPasswordFields newPasswordRef={newPasswordRef} />}
        <SubmitButton loading={isLoading} loadingText={resetting ? 'Saving…' : 'Verifying…'}>
          {resetting ? 'Save password & sign in' : 'Verify & sign in'}
        </SubmitButton>
      </Form>
    </Formik>
  );
}

interface SentToProps {
  sentTo: string;
  email: string;
  disabled: boolean;
  onChange: () => void;
}

/** Where the code went, and a way back to change the email. */
function SentTo({ sentTo, email, disabled, onChange }: SentToProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-emerald-50/80 px-3.5 py-3 ring-1 ring-emerald-600/10 dark:bg-emerald-500/10 dark:ring-emerald-400/20">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
      >
        <MessageCircle className="h-4 w-4" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="text-gray-700 dark:text-gray-200">
          Code sent to WhatsApp <span className="font-semibold tracking-wide text-gray-900 dark:text-white">{sentTo}</span>
        </p>
        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-gray-500 dark:text-gray-400">
          <span className="truncate">{email}</span>
          <span aria-hidden="true">·</span>
          <TextButton onClick={onChange} disabled={disabled} aria-label="Change email">
            Change
          </TextButton>
        </p>
      </div>
    </div>
  );
}

/** Forgot password: the new password twice, with a live checklist. */
function NewPasswordFields({ newPasswordRef }: { newPasswordRef: Ref<HTMLInputElement> }) {
  const { values } = useFormikContext<OtpCodeValues>();

  return (
    <div className="space-y-4">
      <AuthField
        name="newPassword"
        label="New password"
        type="password"
        icon={Lock}
        autoComplete="new-password"
        placeholder={`At least ${NEW_PASSWORD_MIN} characters`}
        revealable
        inputRef={newPasswordRef}
      />
      <AuthField
        name="confirmPassword"
        label="Confirm new password"
        type="password"
        icon={Lock}
        autoComplete="new-password"
        placeholder="Type it again"
        revealable
      />
      <PasswordChecklist password={values.newPassword} confirmation={values.confirmPassword} />
    </div>
  );
}
