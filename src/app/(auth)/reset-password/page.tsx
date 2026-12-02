import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function ResetPasswordPage() {
  // Explicit empty fragment prevents a retired email token being inherited by
  // the browser when following the redirect.
  redirect('/login#');
}
