const MESSAGES: [RegExp, string][] = [
  [/invalid-credential|wrong-password|user-not-found/, 'That email and password do not match an account.'],
  [/email-already-in-use/, 'An account with that email already exists. Try signing in. Accounts are shared with Nhaka Mutupo.'],
  [/weak-password/, 'Choose a password of at least 8 characters.'],
  [/invalid-email/, 'That email address does not look right.'],
  [/popup-closed|cancelled-popup/, 'The Google window was closed before you signed in.'],
  [/popup-blocked/, 'Your browser blocked the Google window. Allow pop-ups for this site and try again.'],
  [/too-many-requests/, 'Too many attempts. Wait a few minutes and try again.'],
  [/unauthorized-domain/, 'This web address is not allowed to sign in yet. Add it in Firebase under Authentication, Settings, Authorised domains.'],
  [/permission-denied|insufficient permissions/i, 'The database refused that. Your access may have changed, or the rules in firestore.rules have not been published.'],
  [/network|unavailable|offline/i, 'No connection to the database. Check your internet and try again.'],
];

/** Firebase's error codes, in words that say what to do next. */
export function friendly(e: unknown): string {
  const text = `${(e as { code?: string })?.code ?? ''} ${e instanceof Error ? e.message : ''}`;
  return MESSAGES.find(([pattern]) => pattern.test(text))?.[1] ?? (e instanceof Error && e.message ? e.message : 'Something went wrong. Try again.');
}

export const when = (at: number) => (at ? new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'just now');
