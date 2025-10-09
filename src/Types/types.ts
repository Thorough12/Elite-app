import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {ImageSourcePropType} from 'react-native';
import { ScreenParamList } from '../Adapter/Navigation/screenTypes';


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
  id?: number;
  img?: ImageSourcePropType;
  language: string;
  value: string;
}

export type NavigationProp = NativeStackNavigationProp<ScreenParamList>;


// Type definitions
export interface LocationData {
  street_address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  lat: number;
  lon: number;
}

export interface LocationSuccessResponse {
  success: true;
  location: LocationData;
}

export interface LocationErrorResponse {
  success: false;
  error_code: LocationErrorCode;
  message: string;
}

export type LocationResponse = LocationSuccessResponse | LocationErrorResponse;

export type LocationErrorCode = 
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'API_ERROR'
  | 'UNKNOWN_ERROR';

export type PermissionResult = true | 'blocked' | false;

export interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

export interface GeocodeResult {
  formatted_address: string;
  address_components: AddressComponent[];
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
}

export interface GeocodeResponse {
  status: string;
  results: GeocodeResult[];
  error_message?: string;
}

export interface ExtractedAddress {
  street_address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
}

// Geolocation Position Error codes enum for better type safety
export enum GeolocationErrorCode {
  PERMISSION_DENIED = 1,
  POSITION_UNAVAILABLE = 2,
  TIMEOUT = 3
}



// Interface for coordinates response
export interface CoordinatesData {
  lat: number;
  lon: number;
}

export interface CoordinatesSuccessResponse {
  success: true;
  coordinates: CoordinatesData;
}

export interface CoordinatesErrorResponse {
  success: false;
  error_code: LocationErrorCode;
  message: string;
}

export type CoordinatesResponse = CoordinatesSuccessResponse | CoordinatesErrorResponse;


