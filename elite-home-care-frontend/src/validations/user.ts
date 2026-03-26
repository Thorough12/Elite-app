import * as Yup from 'yup';

// Basic information validation (Step 1)
export const basicInfoSchema = Yup.object({
  name: Yup.string().required('Name is required'),
  role: Yup.string().required('Role is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  date_of_birth: Yup.string(),
  gender: Yup.string().default('male'),
  social_security_no: Yup.string().required(
    'Social Security Number is required'
  ),
  profile_picture_url: Yup.string().nullable(),
});

// Address information validation (Step 2)
export const addressInfoSchema = Yup.object({
  street_address: Yup.string().required('Street address is required'),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  country: Yup.string().required('Country is required'),
  zipcode: Yup.number()
    .required('Zip code is required')
    .typeError('Zip code must be a number'),
  lat: Yup.number(),
  lon: Yup.number(),
});

// Professional information validation (Step 3)
export const professionalInfoSchema = Yup.object({
  licence_type: Yup.string().nullable(),
  licence_number: Yup.string().nullable(),
  total_experience: Yup.number()
    .nullable()
    .default(0.0)
    .min(0, 'Experience cannot be negative')
    .typeError('Experience must be a number'),
  rate_per_hour: Yup.number()
    .nullable()
    .default(0.0)
    .min(0, 'Rate per hour cannot be negative')
    .typeError('Rate per hour must be a number'),
  rating: Yup.number().nullable().default(0.0),
  hobbies: Yup.string().nullable(),
  long_term_goal: Yup.string().nullable(),
});

// Emergency contact validation (Step 4)
export const emergencyContactSchema = Yup.object({
  emergency_contact_name: Yup.string().required(
    'Emergency contact name is required'
  ),
  emergency_contact_number: Yup.string().required(
    'Emergency contact number is required'
  ),
});

// Combined schema for all steps
export const addUserSchema = [
  basicInfoSchema,
  addressInfoSchema,
  professionalInfoSchema,
  emergencyContactSchema,
];

// Step validation schemas for AddModal component
export const step1ValidationSchema = Yup.object({
  name: Yup.string().required('Name is required'),
  role: Yup.string().required('Role is required'),
  phone: Yup.number()
    .required('Phone number is required')
    .typeError('Invalid phone number'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  social_security_no: Yup.string(),
  profile_picture_url: Yup.string().nullable(),
});

// Edit flow should not force users to re-upload a profile photo
export const step1EditValidationSchema = step1ValidationSchema.shape({
  profile_picture_url: Yup.string().nullable(),
});

export const step2ValidationSchema = Yup.object({
  date_of_birth: Yup.date()
    .required('Date of birth is required')
    .test('is-18', 'You must be at least 18 years old', value => {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();
      return (
        age > 18 ||
        (age === 18 && (monthDiff > 0 || (monthDiff === 0 && dayDiff >= 0)))
      );
    })
    .typeError('Invalid date format'),
  gender: Yup.string().default('male'),
  street_address: Yup.string().required('Street address is required'),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  zipcode: Yup.number().required('Zip code is required').min(0),
  country: Yup.string().required('Country is required'),
  lat: Yup.number(),
  lon: Yup.number(),
});

export const step3ValidationSchema = Yup.object({
  licence_type: Yup.string().nullable(),
  licence_number: Yup.string().nullable(),
  total_experience: Yup.number()
    .nullable()
    .default(0.0)
    .min(0, 'Experience cannot be negative')
    .typeError('Experience must be a number'),
  rate_per_hour: Yup.number().nullable().default(0.0),
  rating: Yup.number().nullable().default(0.0),
  hobbies: Yup.string().nullable(),
  long_term_goal: Yup.string().nullable(),
});

export const step4ValidationSchema = Yup.object({
  // Primary contact is required; others are optional
  emergency_contact_name: Yup.string().required('Emergency contact name is required'),
  emergency_contact_number: Yup.string().required('Emergency contact number is required'),
  emergency_contact_name_two: Yup.string().nullable().optional(),
  emergency_contact_number_two: Yup.string().nullable().optional(),
  emergency_contact_name_three: Yup.string().nullable().optional(),
  emergency_contact_number_three: Yup.string().nullable().optional(),
});
