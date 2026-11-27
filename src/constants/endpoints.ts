export const API_ENDPOINTS = {
  PRODUCTS: {
    LIST: "/products",
    DETAIL: (slug: string) => `/products/${slug}`,
  },
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    SEND_OTP: "/auth/sendOtp",
    VERIFY_OTP: "/auth/verifyOtp",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  CART: {
    GET: "/carts",
    ADD: "/carts/items",
    UPDATE: (id: string) => `/carts/items/${id}`,
    REMOVE: (id: string) => `/carts/items/${id}`,
    CLEAR: "/carts",
  },
  ORDERS: {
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
    DETAIL: (id: string) => `/payments/${id}`,
  },
};
