import { useRef, type KeyboardEvent } from 'react';
import { KeyRound, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOGIN_PANEL_ID, loginTabId } from '../admin-auth.utils';
import type { SignInMethod } from '../admin-auth.types';

const TABS = [
  { method: 'password', label: 'Password', icon: KeyRound },
  { method: 'otp', label: 'WhatsApp OTP', icon: MessageCircle },
] as const;

interface ModeSwitchProps {
  value: SignInMethod;
  disabled: boolean;
  onChange: (method: SignInMethod) => void;
}

/**
 * Password | WhatsApp OTP switch with a highlight that slides to the chosen side.
 * Works as ARIA tabs: Tab reaches the chosen one, the arrow keys (and Home/End)
 * move between them, and focus stays on the tabs.
 */
export function ModeSwitch({ value, disabled, onChange }: ModeSwitchProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = TABS.findIndex((tab) => tab.method === value);
    let next = current;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else next = (current + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    onChange(TABS[next].method);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="How to sign in"
      onKeyDown={onKeyDown}
      className="relative mb-6 grid grid-cols-2 rounded-xl bg-gray-100/90 p-1 dark:bg-gray-800/80"
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm ring-1 ring-gray-900/5 transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-gray-700 dark:ring-white/10',
          value === 'otp' && 'translate-x-full'
        )}
      />
      {TABS.map(({ method, label, icon: Icon }, index) => {
        const selected = method === value;
        return (
          <button
            key={method}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={loginTabId(method)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={LOGIN_PANEL_ID}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(method)}
            className={cn(
              'relative flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bambinos-blue/40 disabled:cursor-not-allowed motion-reduce:transition-none',
              selected
                ? 'text-gray-900 dark:text-white'
                : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
            )}
          >
            {/* Icons only from 360px: on the narrowest phones "WhatsApp OTP" needs the room. */}
            <Icon
              aria-hidden="true"
              className={cn(
                'hidden h-4 w-4 shrink-0 transition-colors duration-200 motion-reduce:transition-none min-[360px]:block',
                selected && (method === 'otp' ? 'text-emerald-600 dark:text-emerald-400' : 'text-bambinos-blue dark:text-blue-400')
              )}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
