export interface LoginPayload {
  email: string;
  password?: string;
}

export interface RegisterPayload extends LoginPayload {
  fullName: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string | null;
  phoneNumber?: string | null;
}

export interface AuthResponse {
  message?: string;
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message?: string;
  userId?: string;
  // Backend register hiện tại chỉ trả {message, userId}, chưa trả token.
  // Giữ 2 field optional để tương thích khi backend nâng cấp auto-login.
  accessToken?: string;
  user?: AuthUser;
}
