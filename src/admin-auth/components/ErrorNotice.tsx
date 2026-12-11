import { AlertCircle, X } from 'lucide-react';

interface ErrorNoticeProps {
  message: string;
  onDismiss: () => void;
}

/**
 * The one place a failed sign-in is explained, inside the card. It shakes once
 * when it appears; the page gives each new failure a new key, so it shakes (and
 * is read out by screen readers) again even when the message is the same.
 */
export function ErrorNotice({ message, onDismiss }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200/80 bg-red-50/90 px-3.5 py-3 text-sm text-red-700 motion-safe:animate-auth-shake dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1 leading-5">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="-m-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-red-500 transition-colors hover:bg-red-100 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 motion-reduce:transition-none dark:hover:bg-red-500/20 dark:hover:text-red-200"
      >
        <X aria-hidden="true" className="h-4 w-4" />
        <span className="sr-only">Dismiss</span>
      </button>
    </div>
  );
}
