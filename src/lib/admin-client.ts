// Client-side caller for /api/admin/* routes. Shows a toast on failure and,
// when a delete needs a fresh sign-in, offers GitHub re-login.
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { REAUTH_REQUIRED } from '@/lib/admin-fields';

// Resolves to true on success; failures are already reported to the user.
export async function adminRequest(url: string, method: string, body?: unknown): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.ok) return true;

    const data = await res.json().catch(() => ({}));
    if (data.code === REAUTH_REQUIRED) {
      toast.error(data.message, {
        duration: 15000,
        action: {
          label: 'GitHub 재로그인',
          onClick: () => signIn('github', { redirectTo: window.location.pathname }),
        },
      });
      return false;
    }
    toast.error(data.message ?? `요청 실패 (${res.status})`);
    return false;
  } catch (e) {
    console.error(e);
    toast.error('요청 실패');
    return false;
  }
}
