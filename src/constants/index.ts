export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  PRODUCTS: '/products',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ACCOUNT: '/account',
  WISHLIST: '/wishlist',
  ABOUT: '/about',
  CONTACT: '/contact',
  ADMIN_LOGIN: '/admin-login',
  ADMIN: '/admin',
} as const;

export const STORAGE_KEYS = {
  TOKEN: 'store_token',
  CART: 'cart',
  WISHLIST: 'wishlist',
  THEME: 'vite-ui-theme',
  TYPE: 'type',
} as const;
