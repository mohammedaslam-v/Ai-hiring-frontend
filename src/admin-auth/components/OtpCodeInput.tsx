import { useContext, useEffect, useRef, useState, type AnimationEvent, type ClipboardEvent } from 'react';
import { useField, useFormikContext } from 'formik';
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from 'input-otp';
import { cn } from '@/lib/utils';
import { formatCountdown } from '../admin-auth.utils';
import type { OtpCodeValues } from '../admin-auth.types';
import { TextButton } from './buttons';

const CODE_LENGTH = 6;
const RESEND_AFTER_MS = 60 * 1000;

/** "123 456" or "Code: 123-456" -> "123456" */
const digitsOnly = (text: string) => text.replace(/\D/g, '');

interface OtpCodeInputProps {
  disabled: boolean;
  /** WhatsApp OTP login: submit the form as soon as the 6th digit is in. */
  submitWhenFilled: boolean;
  /** Called when the 6th digit is in and the form is not submitted (forgot password). */
  onFilled?: () => void;
  /** Goes up by one each time the server refuses the code: the boxes empty out and shake. */
  rejections: number;
  /** Sends a new code; resolves to true once it was sent. */
  onResend: () => Promise<boolean>;
}

/**
 * Six boxes for the WhatsApp code (the Formik field "otp") and a resend link
 * that unlocks after 60 seconds. The countdown is worked out from a deadline,
 * not by counting ticks, so it stays right while the person is away reading
 * WhatsApp (browsers slow down timers in background tabs).
 *
 * The code's error shows only after a submit, never on blur: an error popping
 * up on blur would push the buttons below it down mid-click, and that click
 * (e.g. on "Resend code") would be lost.
 */
export function OtpCodeInput({ disabled, submitWhenFilled, onFilled, rejections, onResend }: OtpCodeInputProps) {
  const [field, meta] = useField<string>('otp');
  const { setFieldValue, setFieldTouched, submitForm, submitCount } = useFormikContext<OtpCodeValues>();
  const inputRef = useRef<HTMLInputElement>(null);
  const [resendAt, setResendAt] = useState(() => Date.now() + RESEND_AFTER_MS);
  const [now, setNow] = useState(() => Date.now());
  const [shaking, setShaking] = useState(false);
  // Focus waits until the boxes are enabled again (they are disabled while a call runs).
  const [focusPending, setFocusPending] = useState(false);

  useEffect(() => {
    const remaining = resendAt - now;
    if (remaining <= 0) return undefined;
    // Wake up when the number of seconds shown changes.
    const timer = window.setTimeout(() => setNow(Date.now()), remaining % 1000 || 1000);
    return () => window.clearTimeout(timer);
  }, [now, resendAt]);

  useEffect(() => {
    if (!focusPending || disabled) return;
    inputRef.current?.focus();
    setFocusPending(false);
  }, [focusPending, disabled]);

  // A refused code: empty the boxes, shake them and put the cursor back.
  const handledRejections = useRef(rejections);
  useEffect(() => {
    if (rejections === handledRejections.current) return;
    handledRejections.current = rejections;
    void setFieldValue('otp', '', false);
    void setFieldTouched('otp', false, false);
    setShaking(true);
    setFocusPending(true);
  }, [rejections, setFieldValue, setFieldTouched]);

  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const error = submitCount > 0 && meta.touched ? meta.error : undefined;

  const resend = async () => {
    if (await onResend()) {
      // The earlier code no longer works, so clear what was typed.
      void setFieldValue('otp', '', false);
      void setFieldTouched('otp', false, false);
      const sentAt = Date.now();
      setNow(sentAt);
      setResendAt(sentAt + RESEND_AFTER_MS);
      setFocusPending(true);
    }
  };

  const onComplete = () => {
    if (submitWhenFilled) void submitForm();
    else onFilled?.();
  };

  // A whole code pasted replaces what is in the boxes, not only what follows the cursor.
  // (Runs before input-otp's own paste handler, which inserts at the selection.)
  const onPasteCapture = (event: ClipboardEvent<HTMLInputElement>) => {
    if (digitsOnly(event.clipboardData.getData('text/plain')).length >= CODE_LENGTH) {
      event.currentTarget.setSelectionRange(0, event.currentTarget.value.length);
    }
  };

  const onShakeEnd = (event: AnimationEvent<HTMLDivElement>) => {
    // The boxes' own animations bubble up here too.
    if (event.target === event.currentTarget) setShaking(false);
  };

  return (
    <div className="space-y-3">
      <label htmlFor="otp" className="sr-only">
        6-digit code from WhatsApp
      </label>
      <div className={cn(shaking && 'motion-safe:animate-auth-shake')} onAnimationEnd={onShakeEnd}>
        <OTPInput
          ref={inputRef}
          id="otp"
          name={field.name}
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          pasteTransformer={digitsOnly}
          onPasteCapture={onPasteCapture}
          value={field.value}
          onChange={(value) => void setFieldValue('otp', value)}
          onComplete={onComplete}
          disabled={disabled}
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'otp-error' : undefined}
          // 36px boxes with 4px gaps on phones (all six fit a 320px screen), 44px from sm up.
          containerClassName="flex items-center justify-center gap-1 has-[:disabled]:opacity-60 sm:gap-2"
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <CodeSlot key={index} index={index} invalid={Boolean(error)} />
          ))}
        </OTPInput>
      </div>
      {error && (
        <p
          id="otp-error"
          className="text-center text-[13px] leading-5 text-red-600 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 dark:text-red-400"
        >
          {error}
        </p>
      )}
      <p className="flex items-center justify-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
        <span>Didn&apos;t get the code?</span>
        <TextButton onClick={resend} disabled={disabled || secondsLeft > 0} className="tabular-nums">
          {secondsLeft > 0 ? `Resend in ${formatCountdown(secondsLeft)}` : 'Resend code'}
        </TextButton>
      </p>
    </div>
  );
}

/** One box: pops in on arrival, glows while it is the active one, and each digit pops as it is typed. */
function CodeSlot({ index, invalid }: { index: number; invalid: boolean }) {
  const { char, hasFakeCaret, isActive } = useContext(OTPInputContext).slots[index];

  return (
    <div
      style={{ animationDelay: `${index * 45}ms` }}
      className={cn(
        'relative flex h-11 w-9 items-center justify-center rounded-lg border bg-white/90 text-lg font-semibold text-gray-900 shadow-sm shadow-gray-900/[0.03] transition-[border-color,box-shadow] duration-150 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-75 motion-safe:fill-mode-both motion-safe:duration-300 motion-reduce:transition-none sm:h-12 sm:w-11 sm:rounded-xl sm:text-xl dark:bg-gray-900/60 dark:text-white',
        isActive
          ? 'border-bambinos-blue ring-4 ring-bambinos-blue/15'
          : invalid
            ? 'border-red-300 dark:border-red-500/60'
            : char
              ? 'border-gray-300 dark:border-gray-600'
              : 'border-gray-200 dark:border-gray-700'
      )}
    >
      {char && (
        <span key={char} className="motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-150">
          {char}
        </span>
      )}
      {hasFakeCaret && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-5 w-px bg-gray-900 motion-safe:animate-caret-blink dark:bg-white" />
        </span>
      )}
    </div>
  );
}
