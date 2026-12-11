export const endpoints = {
  // Auth
  login: '/auth/login',
  verifyLogin: '/auth/login/verify',
  register: '/auth/register',
  verifyEmail: '/auth/verify-email',
  resendVerification: '/auth/resend-verification',
  forgotPassword: '/auth/forgot-password',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  chooseMode: '/auth/mode',

  // My account
  me: '/users/me',
  accountType: (type) => `/users/me/account-types/${type.toUpperCase()}`,

  // Admin
}
