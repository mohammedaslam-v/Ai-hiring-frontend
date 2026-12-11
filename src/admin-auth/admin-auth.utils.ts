// Small helpers for the admin login page: greeting, first name, countdown text,
// the remembered email and the ids that tie the sign-in tabs to their panel.
import type { SignInMethod } from './admin-auth.types';

/** id of the area the Password / WhatsApp OTP tabs control. */
export const LOGIN_PANEL_ID = 'login-panel';
export const loginTabId = (method: SignInMethod): string => `login-tab-${method}`;

/** "Good morning" from 5:00, "Good afternoon" from 12:00, "Good evening" from 17:00. */
export function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Shared mailboxes: never greeted by name.
const SHARED_MAILBOXES = new Set(['admin', 'careers', 'contact', 'hello', 'hire', 'hiring', 'hr', 'info', 'jobs', 'support', 'team']);

/**
 * First name for the welcome message, e.g. krishna.nair@bambinos.live -> "Krishna".
 * Only company addresses are used: personal ones (gmail, yahoo) are often a full
 * name run together or contain numbers. Returns '' when there is no clear name.
 */
export function firstNameFromEmail(email: string): string {
  const [localPart, domain] = email.trim().toLowerCase().split('@');
  if (domain !== 'bambinos.live' || !localPart) return '';
  const first = localPart.split(/[._-]/)[0];
  if (!/^[a-z]{2,}$/.test(first) || SHARED_MAILBOXES.has(first)) return '';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** 42 -> "0:42", 60 -> "1:00". */
export function formatCountdown(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

// The last email that signed in on this browser (never the password), so the
// next visit only needs the password. It stays after sign-out on purpose.
const REMEMBERED_EMAIL_KEY = 'adminLoginEmail';

export function readRememberedEmail(): string {
  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '';
  } catch {
    return ''; // storage can be blocked (e.g. some private-browsing modes)
  }
}

export function rememberEmail(email: string): void {
  try {
    window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
  } catch {
    // Not remembering is fine: the email is simply typed next time.
  }
}
