import { Formik, Form } from 'formik';
import { Lock, Mail } from 'lucide-react';
import { FORM_PLACEHOLDERS } from '@/utils/constants/form';
import { passwordLoginInitialValues, passwordLoginSchema } from '../admin-auth.validation';
import type { PasswordLoginValues } from '../admin-auth.types';
import { AuthField } from './AuthField';
import { SubmitButton, TextButton } from './buttons';

interface PasswordFormProps {
  /** Email carried over from the WhatsApp OTP tab, or remembered from the last sign-in. */
  initialEmail: string;
  isLoading: boolean;
  /** Put the cursor in the first empty field when the form opens. */
  autoFocus: boolean;
  onEmailChange: (email: string) => void;
  onSubmit: (values: PasswordLoginValues) => Promise<void>;
  onForgotPassword: () => void;
}

/** Email + password, with a "Forgot password?" link and a show/hide eye. */
export function PasswordForm({
  initialEmail,
  isLoading,
  autoFocus,
  onEmailChange,
  onSubmit,
  onForgotPassword,
}: PasswordFormProps) {
  return (
    <Formik
      initialValues={passwordLoginInitialValues(initialEmail)}
      validationSchema={passwordLoginSchema}
      onSubmit={onSubmit}
    >
      <Form noValidate className="space-y-5">
        <AuthField
          name="email"
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="username"
          placeholder={FORM_PLACEHOLDERS.ADMIN_EMAIL}
          autoFocus={autoFocus && !initialEmail}
          onValueChange={onEmailChange}
        />
        <AuthField
          name="password"
          label="Password"
          type="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder={FORM_PLACEHOLDERS.PASSWORD}
          autoFocus={autoFocus && Boolean(initialEmail)}
          revealable
          action={
            <TextButton onClick={onForgotPassword} disabled={isLoading}>
              Forgot password?
            </TextButton>
          }
        />
        <SubmitButton loading={isLoading} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </Form>
    </Formik>
  );
}
