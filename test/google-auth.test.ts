import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reply, userA, userB } from './helpers';

const code = 'c'.repeat(43), verifier = 'v'.repeat(43);
describe('Google callback session completion', () => {
  beforeEach(() => {
    vi.resetModules(); localStorage.clear(); sessionStorage.clear();
    window.history.replaceState(null, '', `/auth/google/callback#code=${code}`);
    sessionStorage.setItem('my-ecommerce:google-flow', JSON.stringify({ verifier, baselineId: null, storageAvailable: true, createdAt: Date.now() }));
  });
  async function context() {
    const transport = (await import('@/lib/refresh-session')).authTransport;
    const store = (await import('@/stores/useAuthStore')).useAuthStore;
    const google = await import('@/lib/google-auth');
    return { transport, store, google };
  }
  it('exchanges once under concurrent calls and persists a full session', async () => {
    const { transport, store, google } = await context();
    const adapter = vi.fn(async (config) => reply(config, { data: { status: 'authenticated', accessToken: 'google-access', refreshToken: 'google-refresh', user: userA } }));
    transport.defaults.adapter = adapter;
    await Promise.all([google.finishGoogleSignIn(), google.finishGoogleSignIn()]);
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(store.getState().refreshToken).toBe('google-refresh');
    expect(window.location.hash).toBe('');
    expect(sessionStorage.getItem('my-ecommerce:google-flow')).toBeNull();
  });
  it('does not authenticate until the existing password link succeeds', async () => {
    const { transport, store, google } = await context();
    transport.defaults.adapter = async (config) => {
      if (config.url?.endsWith('/link')) {
        expect(JSON.parse(config.data)).toEqual({ code, verifier, password: 'Existing-password-42' });
        return reply(config, { data: { status: 'authenticated', accessToken: 'google-access', refreshToken: 'google-refresh', user: userA } });
      }
      return reply(config, { data: { status: 'link_required' } });
    };
    expect(await google.finishGoogleSignIn()).toEqual({ status: 'link_required' });
    expect(store.getState().accessToken).toBeNull();
    await google.linkGoogleSignIn('Existing-password-42');
    expect(store.getState().user?.id).toBe(userA.id);
  });
  it('rejects callback codes without browser flow state', async () => {
    sessionStorage.clear();
    const { transport, google } = await context();
    const adapter = vi.fn(); transport.defaults.adapter = adapter;
    await expect(google.finishGoogleSignIn()).rejects.toThrow();
    expect(adapter).not.toHaveBeenCalled();
  });
  it('does not overwrite an account changed in another tab during OAuth', async () => {
    const { transport, store, google } = await context();
    transport.defaults.adapter = async (config) => {
      await store.getState().setAuth('access-b', userB, 'refresh-b');
      return reply(config, { data: { status: 'authenticated', accessToken: 'google-access', refreshToken: 'google-refresh', user: userA } });
    };
    await expect(google.finishGoogleSignIn()).rejects.toThrow('Phiên đăng nhập đã thay đổi');
    expect(store.getState().user?.id).toBe(userB.id);
  });
  it('does not supersede a newer pending login started while OAuth exchange was waiting', async () => {
    const { transport, store, google } = await context();
    transport.defaults.adapter = async (config) => {
      if (config.url?.endsWith('/exchange')) store.getState().beginLogin();
      return reply(config, { data: { status: 'authenticated', accessToken: 'google-access', refreshToken: 'google-refresh', user: userA } });
    };
    await expect(google.finishGoogleSignIn()).rejects.toThrow('Yêu cầu đăng nhập đã thay đổi');
    expect(store.getState().accessToken).toBeNull();
  });
  it('rejects expired browser flow state', async () => {
    sessionStorage.setItem('my-ecommerce:google-flow', JSON.stringify({ verifier, baselineId: null, storageAvailable: true, createdAt: Date.now() - 700000 }));
    const { google } = await context();
    await expect(google.finishGoogleSignIn()).rejects.toThrow('Phiên Google đã hết hạn');
  });
  it('rejects malformed authenticated responses instead of redirecting without a session', async () => {
    const { transport, store, google } = await context();
    transport.defaults.adapter = async (config) => reply(config, { data: { status: 'authenticated', accessToken: 'access-without-user' } });
    await expect(google.finishGoogleSignIn()).rejects.toThrow('Phản hồi đăng nhập Google không hợp lệ');
    expect(store.getState().accessToken).toBeNull();
  });
  it('handles provider cancellation without an exchange request', async () => {
    window.history.replaceState(null, '', '/auth/google/callback#error=google_failed');
    const { transport, google } = await context();
    const adapter = vi.fn(); transport.defaults.adapter = adapter;
    await expect(google.finishGoogleSignIn()).rejects.toThrow();
    expect(adapter).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('');
  });
  it('allows a password retry for the same pending Google link', async () => {
    const { transport, store, google } = await context();
    transport.defaults.adapter = async (config) => {
      if (!config.url?.endsWith('/link')) return reply(config, { data: { status: 'link_required' } });
      if (JSON.parse(config.data).password === 'wrong') return reply(config, { message: 'Sai mật khẩu' }, 401);
      return reply(config, { data: { status: 'authenticated', accessToken: 'google-access', refreshToken: 'google-refresh', user: userA } });
    };
    await google.finishGoogleSignIn();
    await expect(google.linkGoogleSignIn('wrong')).rejects.toThrow();
    expect(store.getState().accessToken).toBeNull();
    await google.linkGoogleSignIn('Existing-password-42');
    expect(store.getState().user?.id).toBe(userA.id);
  });
});
