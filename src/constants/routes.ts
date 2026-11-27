export const ROUTES = {
  HOME: "/",
  SHOP: "/products",
  CART: "/cart",
  CHECKOUT: "/checkout",
  LOGIN: "/login",
  PROFILE: "/profile",
  ORDERS: "/orders",
  ORDER_DETAIL: (id: string) => `/orders/${id}`,
};
