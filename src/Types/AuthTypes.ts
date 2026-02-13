import { Certificate } from './CaregiverType';
import { LanguageType } from './types';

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
  user_description: string
  services: string[]
}

export interface registerAccountInformationTypes {
  first_name: string;
  last_name: string;
  email: string;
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
  user_description: string
  services: string[]
}

export interface EditProfileType {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: {
    day: number | null | string;
    month: number | null | string;
    year: number | null | string;
  };

  state: string;
  city: string;
  zipcode: string;
  lat: number | null;
  lon: number | null;
  street_address: string;
  gender: string,
  profile_picture_url: string,
  country: string,
  user_description: string
  services: string[],
  emergency_contact_name: string,
  emergency_contact_number: string,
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
  platform: string;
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
  data: UserType;
}

export interface UserType {
  SSN: string;
  city: string;
  country: string | null;
  dob: string;
  email: string;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  employee_id: string;
  employee_status: string;
  full_name: string;
  id: string;
  language: string;
  licence_number: string | null;
  licence_type: string | null;
  medical_condition: string;
  medical_note: string;
  phone: string;
  profile_picture_url: string;
  role: 'Caregiver' | 'Admin' | 'Nurse' | string; // Adjust roles as needed
  state: string;
  street_address: string;
  unique_code: number;
  year_of_experience: number;
  zipcode: string;
  refresh_token: string
  access_token: string
  lat: number
  lon: number
  gender: string
  first_name: string
  last_name: string
  about: string
  services: string[]
  attendance: {
    checkin: string
    checkin_id: string
    is_logged_in: boolean
    schedule_id: string
  }
  is_conn_to_agency: boolean
  radius: number,
  session: string
}

export interface ForgotPasswordtypes {
  email: string;
}
export interface SessionId {
  session: string;
}

export interface AuthStateType {
  LANGUAGE: LanguageType | null;
  SESSION_ID: SessionId;
  USER: UserType | {};
  TOKEN: string;
  REF_TOKEN: string;
  CERTIFICATES: Certificate[];
  FCM_TOKEN: string;
  isShowAccountDelete?: boolean;
}

export interface SetTokenType {
  refresh_token: string;
  access_token: string;
}
