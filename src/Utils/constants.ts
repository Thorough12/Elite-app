export const BASE_URL = 'https://api-elite.weavers-web.com/api/v1';
export const AxiosTimeout = 5000;

export const END_POINTS = {
  REGISTER: '/auth/register',
  VERIFY_USER: '/auth/verify-user',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
};

export const USER_TYPE = [
  {label: 'Patient', value: 'client'},
  {label: 'For Caregiver', value: 'caregiver'},
];
