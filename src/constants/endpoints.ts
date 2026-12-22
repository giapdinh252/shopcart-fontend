export const API_ENDPOINTS = {
  PRODUCTS: {
    LIST: "/products",
    BEST_DEALS: "/products/best-deals",
    DETAIL: (slug: string) => `/products/${slug}`,
  },
  CATEGORIES: { LIST: "/categories" },
  FLASH_SALES: { ACTIVE: "/flash-sales/active" },
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    SEND_OTP: "/auth/sendOtp",
    VERIFY_OTP: "/auth/verifyOtp",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    FORGOT_PASSWORD: "/auth/forgot-password",
    VERIFY_RECOVERY_OTP: "/auth/forgot-password/verify-otp",
    RESET_PASSWORD: "/auth/reset-password",
    RESET_REVOKE_OTHERS: "/auth/reset-password/revoke-others",
    GOOGLE_STATUS: "/auth/google/status",
    GOOGLE_START: "/auth/google",
    GOOGLE_EXCHANGE: "/auth/google/exchange",
    GOOGLE_LINK: "/auth/google/link",
  },
  CART: {
    GET: "/carts",
    ADD: "/carts/items",
    UPDATE: (id: string) => `/carts/items/${id}`,
    REMOVE: (id: string) => `/carts/items/${id}`,
    CLEAR: "/carts",
  },
  ORDERS: {
    QUOTE: "/orders/quote",
    CREATE: "/orders",
    MINE: "/orders",
    DETAIL: (id: string) => `/orders/${id}`,
    CANCEL: (id: string) => `/orders/${id}/cancel`,
  },
  COUPONS: {
    VALIDATE: "/coupons/validate",
    AVAILABLE: "/coupons/available",
  },
  USERS: {
    PROFILE: (id: string) => `/users/profile/${id}`,
    ADD_ADDRESS: (id: string) => `/users/${id}/addresses`,
    REMOVE_ADDRESS: (userId: string, addressId: string) =>
      `/users/${userId}/addresses/${addressId}`,
  },
  VARIANTS: {
    DETAIL: (id: string) => `/product-variants/${id}`,
  },
  PAYMENTS: {
    METHODS: "/payments/methods",
    ORDER: (id: string) => `/payments/orders/${id}`,
    MOMO: (id: string) => `/payments/orders/${id}/momo`,
    DETAIL: (id: string) => `/payments/${id}`,
  },
};
