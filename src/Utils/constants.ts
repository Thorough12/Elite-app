export const BASE_URL = 'https://api-elite.weavers-web.com/api/v1';
export const AxiosTimeout = 5000;

export const END_POINTS = {
  REGISTER: '/auth/register',
  VERIFY_USER: '/auth/verify-user',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  FORGOT_PASSWORD: '/auth/forget-password',
  GET_PROFILE: '/profile/view-profile',
  VERIFY_OTP: '/auth/verify-otp',
  RESET_PASS: '/auth/resetpassword',
  CHANGE_PASSWORD: '/profile/change-password',
  DELETE_ACCOUNT: '/profile/delete-account',
  REFRESH_TOKEN:'/auth/token-refresh',
  GET_USER:'/profile/view-profile',
  FILE_UPLOAD:'/core/upload-file',
  PROFILE_EDIT:'/profile/edit-profile'
  // for reset pass// http://127.0.0.1:8000/api/v1/auth/resetpassword
};

export const USER_TYPE = [
  {label: 'Patient', value: 'client'},
  {label: 'For Caregiver', value: 'caregiver'},
];


