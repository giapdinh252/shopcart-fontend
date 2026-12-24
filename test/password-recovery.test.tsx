import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';
import LoginForm from '@/components/features/auth/LoginForm';
import AuthModal from '@/components/features/auth/AuthModal';
import SessionProvider from '@/components/common/SessionProvider';
import { authTransport } from '@/lib/refresh-session';
import api from '@/lib/axios';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAuthModalStore } from '@/stores/useAuthModalStore';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { reply, resetAuth, userA } from './helpers';

const navigation = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => navigation }));
const token = `${'a'.repeat(64)}.${'b'.repeat(43)}`;
const receipt = 'c'.repeat(43), challengeId = 'd'.repeat(43);
const challenge = { message: 'Nếu tài khoản đủ điều kiện, mã OTP sẽ được gửi đến email.', challengeId, expiresIn: 300, resendAfter: 60 };

describe('OTP password recovery modal and session isolation', () => {
  async function defaultReply(config: InternalAxiosRequestConfig) {
    if (config.url === API_ENDPOINTS.AUTH.FORGOT_PASSWORD) return reply(config, { data: challenge });
    if (config.url === API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP) return reply(config, { data: { token, expiresIn: 300 } });
    if (config.url === API_ENDPOINTS.AUTH.RESET_REVOKE_OTHERS) return reply(config, { data: { message: 'Đã thu hồi.', keptCurrentSession: false } });
    return reply(config, { data: { message: 'Đổi mật khẩu thành công.', receipt, confirmationExpiresIn: 300 } });
  }
  beforeEach(async () => {
    await resetAuth();
    useAuthModalStore.setState({ isOpen: false, view: 'login', returnFocus: null });
    window.history.replaceState(null, '', '/products/test');
    navigation.push.mockClear(); navigation.refresh.mockClear();
    authTransport.defaults.adapter = defaultReply;
  });
  afterEach(() => { vi.useRealTimers(); });

  function mount() {
    return render(<StrictMode><SessionProvider><LoginForm /><AuthModal /></SessionProvider></StrictMode>);
  }
  async function open() {
    const opener = screen.getByRole('button', { name: 'Quên mật khẩu?' });
    opener.focus(); fireEvent.click(opener);
    return screen.findByRole('dialog', { name: 'Khôi phục mật khẩu' });
  }
  async function send() {
    fireEvent.change(screen.getByLabelText('Email khôi phục'), { target: { value: 'test@example.test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi mã OTP' }));
    await screen.findByRole('group', { name: 'Mã OTP khôi phục' });
  }
  async function verify() {
    const group = await screen.findByRole('group', { name: 'Mã OTP khôi phục' });
    fireEvent.paste(group, { clipboardData: { getData: () => '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Xác minh OTP' }));
    await screen.findByLabelText('Mật khẩu mới');
  }
  async function submit(password = 'Replacement-password-42', confirmation = password) {
    fireEvent.change(screen.getByLabelText('Mật khẩu mới'), { target: { value: password } });
    fireEvent.change(screen.getByLabelText('Nhập lại mật khẩu mới'), { target: { value: confirmation } });
    fireEvent.click(screen.getByRole('button', { name: 'Đặt mật khẩu mới' }));
  }

  it('opens the modal without navigating and only exposes password fields after verification', async () => {
    mount(); const dialog = await open(); await send();
    expect(within(dialog).queryByLabelText('Mật khẩu mới')).toBeNull();
    expect(window.location.pathname).toBe('/products/test');
    expect(navigation.push).not.toHaveBeenCalled();
    await verify();
    expect(within(dialog).getByLabelText('Mật khẩu mới')).toBeTruthy();
  });
  it('changes login to recovery inside the same modal rather than stacking dialogs', async () => {
    mount(); act(() => useAuthModalStore.getState().openModal('login'));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Quên mật khẩu?' }));
    await screen.findByRole('dialog', { name: 'Khôi phục mật khẩu' });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Về đăng nhập' }));
    await screen.findByRole('dialog', { name: 'Chào mừng bạn quay lại!' });
    expect(window.location.pathname).toBe('/products/test');
  });
  it('shows generic email response and does not mutate an existing session', async () => {
    await useAuthStore.getState().setAuth('access-a', userA, 'refresh-a');
    const adapter = vi.fn(defaultReply); authTransport.defaults.adapter = adapter;
    mount(); await open(); await send();
    await screen.findByText(challenge.message);
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().accessToken).toBe('access-a');
  });
  it('keeps the OTP step after an invalid code without triggering session refresh', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => config.url === API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP
      ? reply(config, { message: 'Mã OTP không đúng hoặc hết hạn.' }, 400) : defaultReply(config));
    authTransport.defaults.adapter = adapter;
    mount(); await open(); await send();
    fireEvent.paste(screen.getByRole('group', { name: 'Mã OTP khôi phục' }), { clipboardData: { getData: () => '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Xác minh OTP' }));
    await screen.findByText('Mã OTP không đúng hoặc hết hạn.');
    expect(screen.queryByLabelText('Mật khẩu mới')).toBeNull();
    expect(adapter).toHaveBeenCalledTimes(2);
  });
  it('submits only the server-issued verified token and never auto logs in', async () => {
    authTransport.defaults.adapter = async (config) => {
      if (config.url === API_ENDPOINTS.AUTH.RESET_PASSWORD) expect(JSON.parse(config.data)).toEqual({ token, password: 'Replacement-password-42' });
      return defaultReply(config);
    };
    mount(); await open(); await send(); await verify(); await submit();
    await screen.findByText('Đổi mật khẩu thành công.');
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(window.location.pathname).toBe('/products/test');
    expect(localStorage.getItem('my-ecommerce:session')).toBeNull();
  });
  it('does not submit mismatched passwords', async () => {
    const adapter = vi.fn(defaultReply); authTransport.defaults.adapter = adapter;
    mount(); await open(); await send(); await verify(); await submit('Replacement-password-42', 'different');
    await screen.findByText('Mật khẩu nhập lại không khớp.');
    expect(adapter).toHaveBeenCalledTimes(2);
  });
  it('shows expired reset permission and allows requesting another OTP in the modal', async () => {
    authTransport.defaults.adapter = async (config) => config.url === API_ENDPOINTS.AUTH.RESET_PASSWORD
      ? reply(config, { message: 'Quyền đặt lại mật khẩu đã hết hạn.' }, 400) : defaultReply(config);
    mount(); await open(); await send(); await verify(); await submit();
    await screen.findByText('Quyền đặt lại mật khẩu đã hết hạn.');
    fireEvent.click(screen.getByRole('button', { name: 'Yêu cầu OTP mới' }));
    await screen.findByLabelText('Email khôi phục');
    expect(screen.queryByLabelText('Mật khẩu mới')).toBeNull();
  });
  it('keeps all existing sessions when the user skips revocation', async () => {
    await useAuthStore.getState().setAuth('access-a', userA, 'refresh-a');
    const adapter = vi.fn(defaultReply); authTransport.defaults.adapter = adapter;
    mount(); await open(); await send(); await verify(); await submit();
    fireEvent.click(await screen.findByRole('button', { name: 'Giữ các phiên hiện tại' }));
    await screen.findByText('Giữ các phiên đăng nhập hiện tại.');
    expect(adapter).toHaveBeenCalledTimes(3);
    expect(useAuthStore.getState().accessToken).toBe('access-a');
  });
  it('sends current session proof without changing local auth from the revocation response', async () => {
    await useAuthStore.getState().setAuth('access-a', userA, 'refresh-a');
    authTransport.defaults.adapter = async (config) => {
      if (config.url === API_ENDPOINTS.AUTH.RESET_REVOKE_OTHERS) {
        expect(JSON.parse(config.data)).toEqual({ receipt, currentAccessToken: 'access-a', currentRefreshToken: 'refresh-a' });
        return reply(config, { data: { message: 'Đã thu hồi.', keptCurrentSession: true } });
      }
      return defaultReply(config);
    };
    mount(); await open(); await send(); await verify(); await submit();
    fireEvent.click(await screen.findByRole('button', { name: 'Đăng xuất các thiết bị khác' }));
    await screen.findByText('Đã đăng xuất các phiên khác và giữ phiên hiện tại.');
    expect(useAuthStore.getState().accessToken).toBe('access-a');
  });
  it('can retry revocation failures without reporting false success', async () => {
    let attempts = 0;
    authTransport.defaults.adapter = async (config) => config.url === API_ENDPOINTS.AUTH.RESET_REVOKE_OTHERS && ++attempts === 1
      ? reply(config, { message: 'Store unavailable' }, 503) : defaultReply(config);
    mount(); await open(); await send(); await verify(); await submit();
    fireEvent.click(await screen.findByRole('button', { name: 'Đăng xuất các thiết bị khác' }));
    await screen.findByText('Store unavailable');
    expect(screen.queryByText('Đã đăng xuất tất cả phiên cũ của tài khoản được reset.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất các thiết bị khác' }));
    await screen.findByText('Đã đăng xuất tất cả phiên cũ của tài khoản được reset.');
  });
  it('waits 60 seconds before resend and verifies against the new challenge', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    let sends = 0;
    const nextId = 'e'.repeat(43);
    authTransport.defaults.adapter = async (config) => {
      if (config.url === API_ENDPOINTS.AUTH.FORGOT_PASSWORD) return reply(config, { data: { ...challenge, challengeId: ++sends === 1 ? challengeId : nextId } });
      if (config.url === API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP) expect(JSON.parse(config.data).challengeId).toBe(nextId);
      return defaultReply(config);
    };
    mount(); await open(); await send();
    expect((screen.getByRole('button', { name: 'Gửi lại OTP sau 60s' }) as HTMLButtonElement).disabled).toBe(true);
    act(() => { vi.advanceTimersByTime(60000); });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi lại OTP' }));
    await waitFor(() => expect(sends).toBe(2));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Gửi lại OTP sau 60s' })).toBeTruthy());
    await verify();
  });
  it('shows server retry delay instead of entering a dead-end OTP step after reopen', async () => {
    let sends = 0;
    authTransport.defaults.adapter = async (config) => config.url === API_ENDPOINTS.AUTH.FORGOT_PASSWORD && ++sends > 1
      ? reply(config, { message: 'Vui lòng chờ trước khi yêu cầu OTP mới.', retryAfter: 58 }, 429) : defaultReply(config);
    mount(); await open(); await send();
    fireEvent.click(screen.getByRole('button', { name: 'Đóng hộp thoại' }));
    await open();
    fireEvent.change(screen.getByLabelText('Email khôi phục'), { target: { value: 'test@example.test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi mã OTP' }));
    await screen.findByText('Vui lòng chờ trước khi yêu cầu OTP mới.');
    expect(screen.getByLabelText('Email khôi phục')).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Mã OTP khôi phục' })).toBeNull();
    expect((screen.getByRole('button', { name: 'Gửi lại OTP sau 58s' }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('ignores an old pending login when recovery is opened and keeps its OTP progress', async () => {
    let complete!: () => void;
    api.defaults.adapter = async (config) => new Promise((resolve) => {
      complete = () => resolve(reply(config, { data: { accessToken: 'old-login-access', refreshToken: 'old-login-refresh', user: userA } }));
    });
    mount();
    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'test@example.test' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'Existing-password-42' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/ }));
    await waitFor(() => expect(complete).toBeTypeOf('function'));
    expect((screen.getByRole('button', { name: 'Quên mật khẩu?' }) as HTMLButtonElement).disabled).toBe(true);
    act(() => useAuthModalStore.getState().openModal('forgot-password'));
    await send();
    await act(async () => { complete(); });
    expect(screen.getByRole('dialog', { name: 'Khôi phục mật khẩu' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Mã OTP khôi phục' })).toBeTruthy();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(navigation.push).not.toHaveBeenCalled();
  });
  it('focuses the successful reset and completed session choice for keyboard users', async () => {
    mount(); await open(); await send(); await verify(); await submit();
    const success = await screen.findByText('Đổi mật khẩu thành công.');
    expect(document.activeElement).toBe(success);
    fireEvent.click(screen.getByRole('button', { name: 'Giữ các phiên hiện tại' }));
    const completed = await screen.findByText('Giữ các phiên đăng nhập hiện tại.');
    expect(document.activeElement).toBe(completed);
  });
  it('clears secrets on close and ignores a late OTP verification response', async () => {
    let resolve!: () => void;
    authTransport.defaults.adapter = async (config) => config.url === API_ENDPOINTS.AUTH.VERIFY_RECOVERY_OTP
      ? new Promise((done) => { resolve = () => done(reply(config, { data: { token, expiresIn: 300 } })); }) : defaultReply(config);
    mount(); await open(); await send();
    fireEvent.paste(screen.getByRole('group', { name: 'Mã OTP khôi phục' }), { clipboardData: { getData: () => '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Xác minh OTP' }));
    await waitFor(() => expect(resolve).toBeTypeOf('function'));
    fireEvent.click(screen.getByRole('button', { name: 'Đóng hộp thoại' }));
    await open();
    await act(async () => { resolve(); });
    expect(screen.getByLabelText('Email khôi phục')).toBeTruthy();
    expect(screen.queryByLabelText('Mật khẩu mới')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Mã OTP khôi phục' })).toBeNull();
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain(token);
  });
  it('clears entered passwords after closing and reopening the recovery modal', async () => {
    mount(); await open(); await send(); await verify();
    fireEvent.change(screen.getByLabelText('Mật khẩu mới'), { target: { value: 'Sensitive-password-42' } });
    fireEvent.click(screen.getByRole('button', { name: 'Đóng hộp thoại' }));
    await open();
    expect(screen.getByLabelText('Email khôi phục')).toBeTruthy();
    expect(screen.queryByDisplayValue('Sensitive-password-42')).toBeNull();
  });
  it('traps focus, closes on Escape, restores focus and unlocks the page', async () => {
    mount(); const opener = screen.getByRole('button', { name: 'Quên mật khẩu?' });
    const previousOverflow = document.body.style.overflow;
    await open();
    expect(document.activeElement).toBe(screen.getByLabelText('Email khôi phục'));
    expect(document.body.style.overflow).toBe('hidden');
    const close = screen.getByRole('button', { name: 'Đóng hộp thoại' });
    close.focus(); fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Về đăng nhập' }));
    fireEvent.keyDown(document, { key: 'Tab' }); expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe(previousOverflow);
  });
});
