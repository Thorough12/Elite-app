/* eslint-disable @typescript-eslint/no-explicit-any */
import toast from 'react-hot-toast';
import useAuthStore from '../stores/useAuthStore';
import { FormikHelpers } from 'formik';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { post } from '../utils/apiUtils';
import { addOrLoginUserToFirebase } from '../utils/firebaseUtils';

// Define interfaces for login
export interface LoginValues {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// Updated LoginResponse interface to match the actual API response
interface LoginResponse {
  message: string;
  data: {
    full_name: string;
    role: number;
    user_id: string;
    email: string;
    phone: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    profile_picture_url: string | null;
    gender?: 'male' | 'female' | 'other';
    agency_name?: string;
  };
}

// Define interfaces for registration
export interface RegistrationValues {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  state: string;
  city: string;
  country: string; // Added country field
  zipcode: number;
  lat?: number;
  lon?: number;
  street_address: string;
  language?: string;
  role?: string;
  agency_name?: string;
}

// Define interface for forgot password
export interface ForgotPasswordValues {
  email: string;
}

// Define interface for forgot password response
interface ForgotPasswordResponse {
  sucess: boolean;
  message: string;
  data: {
    session: string;
  };
}

// Define interface for reset password
export interface ResetPasswordValues {
  password: string;
  confirmPassword: string;
  session?: string;
}

// Define interface for verification code
export interface VerifyCodeValues {
  otp: string;
}

export interface RegistrationFormValues extends RegistrationValues {
  address: any;
  address_details?: {
    streetAddress?: string;
    locality?: string;
    administrativeAreaLevel1?: string;
    country?: string;
    postalCode?: string;
    lat?: number;
    lng?: number;
  };
}

// Updated registration response interface to match the actual API response
interface RegistrationResponse {
  sucess: boolean;
  message: string;
  data: {
    session: string;
  };
}

export const LoginUser = async (
  values: LoginValues,
  formikHelpers?: FormikHelpers<LoginValues>
) => {
  try {
    // Step 1: Add or login user to Firebase Auth
    await addOrLoginUserToFirebase({
      email: values.email,
      password: values.password,
    });

    // Step 2: Proceed with backend login as before
    const response = await post<LoginResponse>(
      getApiUrl(ENDPOINTS.AUTH.LOGIN),
      {
        email: values.email,
        password: values.password,
      }
    );

    if (!response.isSuccess || !response.data) {
      if (formikHelpers) {
        formikHelpers.setSubmitting(false);
      }
      return false;
    }

    const login = useAuthStore.getState().login;

    const nameParts = response.data.data.full_name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    login(
      {
        id: response.data.data.user_id,
        email: response.data.data.email,
        firstName: firstName,
        lastName: lastName,
        gender: response.data.data.gender,
        agency_name: response.data.data.agency_name,
        address: {
          city: response.data.data.city,
          state: response.data.data.state,
          country: response.data.data.country,
          street: response.data.data.address,
          postalCode: response.data.data.zipcode,
        },
        profile_picture_url: response.data.data.profile_picture_url || '',
        phoneNumber: response.data.data.phone,
        role: response.data.data.role.toString(),
      },
      '',
      !!values.rememberMe
    );

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    return true;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    return false;
  }
};

export const RegisterUser = async (
  values: RegistrationFormValues,
  formikHelpers?: FormikHelpers<RegistrationFormValues>
) => {
  const subdata: RegistrationValues = {
    first_name: values.first_name,
    last_name: values.last_name,
    email: values.email,
    password: values.password,
    phone: '+1' + values.phone,
    dob: values.dob,
    state: values.address_details?.administrativeAreaLevel1 || '',
    city: values.address_details?.locality || '',
    country: values.address_details?.country || '',
    zipcode: parseInt(values.address_details?.postalCode || '0'),
    lat: values.address_details?.lat,
    lon: values.address_details?.lng,
    street_address: values.address,
    role: 'agency',
    language: 'en',
    agency_name: values.agency_name || '',
  };

  try {
    // Use the global API request handler with automatic error handling
    const { data, isSuccess, error } = await post<RegistrationResponse>(
      getApiUrl(ENDPOINTS.AUTH.REGISTER),
      subdata
    );

    console.log(isSuccess, 'isSuccess');
    console.log(data, 'data');
    console.log(error, 'error');

    // If the request failed, handle the error and return
    if (!isSuccess) {
      if (formikHelpers) {
        formikHelpers.setSubmitting(false);
      }
      return false;
    }

    // If we don't have data, something went wrong
    if (!data) {
      toast.error('Unexpected response from server. Please try again.');
      if (formikHelpers) {
        formikHelpers.setSubmitting(false);
      }
      return false;
    }

    // Store the session ID in sessionStorage for use on verification page
    sessionStorage.setItem('verification-session', data.data.session);

    // Trigger the registration success modal
    // This will be handled by a custom event that will be listened to in the Registration component
    window.dispatchEvent(new CustomEvent('registration:success'));

    // Reset form submission state if formik helpers are provided
    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    // Return success
    return true;
  } catch (error) {
    // This block would only execute for errors not caught by our global handler
    // Such as errors in the navigation or state updates
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';

    console.log('Registration error:', errorMessage);

    toast.error(errorMessage);

    // Reset form submission state if formik helpers are provided
    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    return false;
  }
};

export const ForgotPassword = async (
  values: ForgotPasswordValues,
  formikHelpers?: FormikHelpers<ForgotPasswordValues>,
  navigateCallback?: (path: string) => void
) => {
  try {
    const { data, isSuccess } = await post<ForgotPasswordResponse>(
      getApiUrl(ENDPOINTS.AUTH.FORGOT_PASSWORD),
      { email: values.email }
    );

    if (isSuccess && data) {
      toast.success(data.message);
      // Store the session ID in sessionStorage for use on verification page
      sessionStorage.setItem('reset-password-session', data.data.session);

      // Redirect to verification page with type=forgot
      if (navigateCallback) {
        setTimeout(() => {
          navigateCallback(
            `/auth/verify-code?type=forgot&session=${data.data.session}`
          );
        }, 500);
      }
    }

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    return true;
  } catch (error) {
    // This block would only execute for errors not caught by our global handler
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
    return false;
  }
};

export const ResetPassword = async (
  values: ResetPasswordValues,
  formikHelpers?: FormikHelpers<ResetPasswordValues>,
  navigateCallback?: (path: string) => void
) => {
  // Extract session from sessionStorage or URL query params
  const resetSession = sessionStorage.getItem('reset-password-session') || '';
  let session = resetSession;

  // If no session in storage, try to get from URL
  if (!session) {
    const urlParams = new URLSearchParams(window.location.search);
    session = urlParams.get('session') || '';
  }

  try {
    const { isSuccess, data } = await post<{ message: string }>(
      getApiUrl(ENDPOINTS.AUTH.RESET_PASSWORD),
      {
        session: session,
        new_password: values.password,
        confirm_password: values.password,
      }
    );

    if (isSuccess) {
      toast.success(data?.message || 'Password reset successfully');
      // Clear the session from storage
      sessionStorage.removeItem('reset-password-session');

      setTimeout(() => {
        // Redirect to login page after successful password reset
        if (navigateCallback) {
          navigateCallback('/auth/login');
        }
      }, 500);
    }

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
  } catch (error) {
    // This block would only execute for errors not caught by our global handler
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
  }
};

export const VerifyCode = async (
  values: VerifyCodeValues,
  formikHelpers?: FormikHelpers<VerifyCodeValues>,
  navigateCallback?: (path: string) => void
) => {
  try {
    // Get session from sessionStorage
    const session = sessionStorage.getItem('verification-session') || '';

    const { isSuccess } = await post<VerifyResponse>(
      getApiUrl(ENDPOINTS.AUTH.VERIFY_OTP),
      {
        otp: values.otp,
        session: session,
      }
    );

    if (isSuccess) {
      // After successful verification, redirect to login page
      if (navigateCallback) {
        setTimeout(() => {
          // Clear the verification session
          sessionStorage.removeItem('verification-session');
          navigateCallback('/auth/login');
        }, 500);
      }
    }

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
  } catch (error) {
    // This block would only execute for errors not caught by our global handler
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
  }
};

/**
 * Refreshes the authentication token via cookies
 * @returns Promise resolving to a boolean indicating success
 */
export const refreshToken = async (): Promise<boolean> => {
  try {
    const { isSuccess } = await post(
      getApiUrl(ENDPOINTS.AUTH.REFRESH_TOKEN),
      {}
    );
    return isSuccess;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return false;
  }
};

/**
 * Logs out the user and blacklists the current authentication tokens
 * @returns Promise resolving to a boolean indicating success
 */
export const LogoutUser = async (): Promise<boolean> => {
  try {
    // Make API call to blacklist the tokens
    const { isSuccess } = await post<{ message: string }>(
      getApiUrl(ENDPOINTS.AUTH.LOGOUT),
      {}
    );

    // Sign out from Firebase
    try {
      const { signOutFromFirebase } = await import('../utils/firebaseUtils');
      await signOutFromFirebase();
      console.log('Successfully signed out from Firebase');
    } catch (firebaseError) {
      console.error('Firebase sign-out error:', firebaseError);
    }

    // Get the store's logout function to update local state
    const logout = useAuthStore.getState().logout;

    // Call the logout function to clear local state regardless of API response
    logout();

    return isSuccess;
  } catch (error) {
    // Error is already handled by API utils, but we still want to clear local state
    const logout = useAuthStore.getState().logout;
    logout();

    console.error('Logout error:', error);
    return false;
  }
};

// Created the VerifyResponse interface to match the structure of the provided API response.
export interface VerifyResponse {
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
    gender?: 'male' | 'female' | 'other';
    agency_name?: string;
  };
}
