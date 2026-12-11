import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubmitButtonProps {
  loading: boolean;
  /** Replaces the label while loading, e.g. "Signing in…". */
  loadingText: string;
  /** Optional icon before the label. */
  icon?: ReactNode;
  children: ReactNode;
}

/** The big blue button at the bottom of each form. */
export function SubmitButton({ loading, loadingText, icon, children }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-bambinos-blue to-blue-600 text-[15px] font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:shadow-xl hover:shadow-blue-600/30 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-bambinos-blue/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:shadow-lg disabled:hover:brightness-100 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {loading ? <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" /> : icon}
      {loading ? loadingText : children}
    </button>
  );
}

/** A small text link-style button: "Forgot password?", "Change", "Resend code"... */
export function TextButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-md text-sm font-medium text-bambinos-blue transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bambinos-blue/40 disabled:cursor-not-allowed disabled:text-gray-400 motion-reduce:transition-none dark:text-blue-400 dark:hover:text-blue-300 dark:disabled:text-gray-500',
        className
      )}
      {...props}
    />
  );
}
