import { FormikHelpers } from 'formik';
import toast from 'react-hot-toast';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { post } from '../utils/apiUtils';

// Define interface for AddUser request
export interface AddUserValues {
  name: string;
  role: string;
  phone: string;
  email: string;
  date_of_birth?: string;
  state: string;
  city: string;
  zipcode: string;
  lat?: number;
  lon?: number;
  street_address: string;
  country: string;
  gender: string;
  social_security_no: string;
  profile_picture_url?: string;
  rating?: number;
  current_experience?: number;
  total_experience?: number;
  licence_type?: string | null;
  licence_number?: string | null;
  rate_per_hour?: number;
  hobbies?: string | null;
  long_term_goal?: string | null;
  emergency_contact_name: string;
  emergency_contact_number: string;
  emergency_contact_name_two: string;
  emergency_contact_number_two: string;
  emergency_contact_name_three: string;
  emergency_contact_number_three: string;
}

// Define interface for AddUser response
interface AddUserResponse {
  sucess: boolean;
  message: string;
  data: {
    id: string;
    full_name: string;
    ssn: string | null;
    phone: string;
    email: string;
  };
}

/**
 * Adds a new user with the specified role
 * @param values - The user data to be added
 * @param formikHelpers - Optional Formik helpers for form state management
 * @returns A promise resolving to a boolean indicating success
 */
export const AddUser = async (
  values: AddUserValues,
  formikHelpers?: FormikHelpers<AddUserValues>
): Promise<boolean> => {
  try {
    const { data, isSuccess } = await post<AddUserResponse>(
      getApiUrl(ENDPOINTS.AGENCY.ADD_USER),
      values
    );

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    if (isSuccess && data) {
      // Dispatch a custom event that the modal component can listen for
      window.dispatchEvent(
        new CustomEvent('user:added', {
          detail: data.data,
        })
      );
      return true;
    }

    return false;
  } catch (error) {
    // Error handling is done by apiUtils, but we reset form submission state
    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);
    return false;
  }
};

/**
 * Adds a new member with comprehensive details
 * @param values - The member data to be added
 * @param formikHelpers - Optional Formik helpers for form state management
 * @returns A promise resolving to the API response or false if failed
 */
export const AddMember = async (
  values: AddUserValues,
  formikHelpers?: FormikHelpers<AddUserValues>
): Promise<AddUserResponse | false> => {
  try {
    const { data, isSuccess } = await post<AddUserResponse>(
      getApiUrl(ENDPOINTS.AGENCY.ADD_USER),
      values
    );

    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }

    if (isSuccess && data) {
      window.dispatchEvent(
        new CustomEvent('member:added', {
          detail: data.data,
        })
      );
      formikHelpers?.resetForm();
      return data;
    }

    return false;
  } catch (error) {
    if (formikHelpers) {
      formikHelpers.setSubmitting(false);
    }
    const errorMessage =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    toast.error(errorMessage);
    return false;
  }
};
