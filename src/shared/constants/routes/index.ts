export const ROOT_ROUTES = {
  AUTH: 'Auth',
  MAIN: 'Main',
} as const;

export const AUTH_ROUTES = {
  LOGIN: 'Login',
  REGISTER: 'Register',
  FORGOT_PASSWORD: 'ForgotPassword',
} as const;

export const MAIN_ROUTES = {
  MAIN_TABS: 'MainTabs',
  ADD_TRANSACTION: 'AddTransaction',
  TRANSACTION_DETAILS: 'TransactionDetails',
  EDIT_TRANSACTION: 'EditTransaction',
} as const;

export const TAB_ROUTES = {
  DASHBOARD: 'Dashboard',
  TRANSACTIONS: 'Transactions',
  ANALYTICS: 'Analytics',
  REPORTS: 'Reports',
  PROFILE: 'Profile',
} as const;
