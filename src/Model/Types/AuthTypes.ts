export interface createAccountInformationTypes {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
  dob: {
    day: number | null;
    month: number | null;
    year: number | null;
  };
  social_security_no: string;
  role: 'client' | 'caregiver' | 'agency' | ''; // restrict to valid role strings
  state: string;
  city: string;
  zipcode: number | null;
  lat: number | null;
  lon: number | null;
  street_address: string;
  language: string | undefined;
}
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    session: string;
  };
}

export interface verifyUserBody {
  session: string;
  otp: number;
}

export interface SigninUserInformationTypes {
  email: string;
  password: string;
}
export interface ResetPasswordTypes {
  new_password: string;
  session: string;
  confirm_password: string;
}
export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
  confirm_password: string;
}
export interface ChangePasswordTypes {
  old_password: string;
  new_password: string;
  confirm_password: string;
}
export interface ResetPasswordResponse {
  new_password: string;
  session: string;
  confirm_password: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data: {
    full_name: string;
  };
}
export interface SigninUserResponseType {
  success: boolean;
  message: string;
  data: {
    full_name: string;
    role: string;
    user_id: string;
    email: string;
    phone: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    profile_picture_url: string | null;
    access_token: string;
    refresh_token: string;
    unique_code: string;
  };
}

export interface ForgotPasswordtypes {
  email: string;
}
export const USER_TYPE = [
  {label: 'User', value: 'user'},
  {label: 'Caregiver', value: 'caregiver'},
];
