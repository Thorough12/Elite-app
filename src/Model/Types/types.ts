import {ImageSourcePropType} from 'react-native';

export type errorTypes = {
  response: {
    status: number;
    data: {
      success: boolean;
      message: string;
      timestamp: string;
    };
  };
};

export type UserTypes = string;

export interface LanguageType {
  id: number;
  img: ImageSourcePropType;
  language: string;
  value: string;
}

export type UserInfoType = {
  full_name: string;
  role: string;
  user_id: string;
  email: string;
  phone: string;
  address: string;
  country: string | null;
  state: string;
  city: string;
  zipcode: string;
  profile_picture_url: string | null;
  unique_code: string;
  access_token: string;
  refresh_token: string;
};
