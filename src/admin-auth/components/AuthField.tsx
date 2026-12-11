import { useState, type ReactNode, type Ref } from 'react';
import { useField, useFormikContext } from 'formik';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuthFieldProps {
  /** Formik field name; also the input's id. */
  name: string;
  label: string;
  type: 'email' | 'password';
  icon: LucideIcon;
  autoComplete: string;
  placeholder?: string;
  autoFocus?: boolean;
  /** Adds an eye button that shows / hides what was typed (password fields). */
  revealable?: boolean;
  /** Shown at the right end of the label row, e.g. "Forgot password?". */
  action?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
  /**
   * Told about every change, in the same event as the typing. (Not from an effect:
   * effects run later, and a tab switched in the same moment would miss the change.)
   */
  onValueChange?: (value: string) => void;
}

/**
 * One labelled input of the login card, with an icon, a soft focus glow and its
 * error below. Errors appear after the first submit and then follow the typing.
 * They are not shown on blur: an error popping up on blur would push the
 * buttons below down in the middle of a click, and that click would be lost.
 */
export function AuthField({
  name,
  label,
  type,
  icon: Icon,
  autoComplete,
  placeholder,
  autoFocus,
  revealable = false,
  action,
  inputRef,
  onValueChange,
}: AuthFieldProps) {
  const [field, meta] = useField<string>(name);
  const { submitCount } = useFormikContext();
  const [revealed, setRevealed] = useState(false);
  const error = submitCount > 0 && meta.touched ? meta.error : undefined;
  const errorId = `${name}-error`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={name} className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {label}
        </label>
        {action}
      </div>
      <div className="group relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-bambinos-blue motion-reduce:transition-none"
        />
        <input
          {...field}
          onChange={(event) => {
            field.onChange(event);
            onValueChange?.(event.target.value);
          }}
          ref={inputRef}
          id={name}
          type={revealable && revealed ? 'text' : type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-11 w-full rounded-xl border border-gray-200 bg-white/80 pl-10 text-base text-gray-900 shadow-sm shadow-gray-900/[0.03] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-gray-400 hover:border-gray-300 focus:border-bambinos-blue focus:ring-4 focus:ring-bambinos-blue/15 motion-reduce:transition-none sm:text-[15px] dark:border-gray-700 dark:bg-gray-900/60 dark:text-white dark:placeholder:text-gray-500 dark:hover:border-gray-600',
            revealable ? 'pr-11' : 'pr-3.5',
            error && 'border-red-300 hover:border-red-300 focus:border-red-400 focus:ring-red-500/15 dark:border-red-500/60'
          )}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setRevealed((shown) => !shown)}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bambinos-blue/40 motion-reduce:transition-none dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            {revealed ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
            <span className="sr-only">{revealed ? 'Hide password' : 'Show password'}</span>
          </button>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          className="text-[13px] leading-5 text-red-600 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
