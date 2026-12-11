import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NEW_PASSWORD_MIN } from '../admin-auth.validation';

interface PasswordChecklistProps {
  password: string;
  confirmation: string;
}

/** Live checklist under the new-password fields: each rule ticks green once met. */
export function PasswordChecklist({ password, confirmation }: PasswordChecklistProps) {
  const rules = [
    { label: `At least ${NEW_PASSWORD_MIN} characters`, met: password.length >= NEW_PASSWORD_MIN },
    { label: 'Passwords match', met: confirmation.length > 0 && confirmation === password },
  ];

  return (
    <ul aria-label="Password requirements" className="space-y-1.5">
      {rules.map(({ label, met }) => (
        <li
          key={label}
          data-met={met}
          className={cn(
            'flex items-center gap-2 text-[13px] transition-colors duration-200 motion-reduce:transition-none',
            met ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none',
              met ? 'bg-emerald-500 text-white' : 'border border-gray-300 dark:border-gray-600'
            )}
          >
            {met && <Check className="h-3 w-3 motion-safe:animate-in motion-safe:zoom-in-50" strokeWidth={3} />}
          </span>
          {label}
          <span className="sr-only">{met ? '(done)' : '(not yet)'}</span>
        </li>
      ))}
    </ul>
  );
}
