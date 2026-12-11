import type { Welcome } from '../admin-auth.types';

/**
 * Shown in the card for a moment after signing in: a tick that draws itself,
 * a personal welcome, and then the dashboard opens (see useAdminLogin).
 * Without animations (reduced motion) the tick is simply there.
 */
export function SuccessView({ name, passwordSaved }: Welcome) {
  return (
    <div role="status" className="flex flex-col items-center py-6 text-center">
      <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-50 motion-safe:duration-300 dark:bg-emerald-500/10">
        {/* One ripple that grows and fades (the animation ends invisible). */}
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-emerald-400/30 motion-safe:animate-auth-ripple motion-reduce:hidden" />
        <svg viewBox="0 0 24 24" aria-hidden="true" className="relative h-8 w-8 text-emerald-600 dark:text-emerald-400">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            className="motion-safe:animate-auth-draw"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:fill-mode-both motion-safe:delay-150 motion-safe:duration-300 dark:text-white">
        {name ? `Welcome back, ${name}!` : 'Welcome back!'}
      </h2>
      <p className="mt-1.5 text-sm text-gray-500 motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:delay-300 motion-safe:duration-300 dark:text-gray-400">
        {passwordSaved ? 'Password saved. ' : ''}Opening your dashboard…
      </p>
    </div>
  );
}
