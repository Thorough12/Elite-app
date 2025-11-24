import { string, ref, number, object, array } from 'yup';

export const Validations = {
  first_name: string()
    .required('First name is required')
    .min(2, 'Minimum 2 characters required')
    .max(50, 'Maximum 50 characters allowed')
    .trim(),

  last_name: string()
    .required('Last name is required')
    .min(2, 'Minimum 2 characters required')
    .max(50, 'Maximum 50 characters allowed')
    .trim(),

  email: string()
    .required('Email is required')
    .email('Invalid email format')
    .trim(),

  password: string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be under 100 characters'),
  new_password: string()
    .required('New password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be under 100 characters'),
  confirm_password: string()
    .required('Confirm password is required')
    .oneOf([ref('new_password')], 'Passwords must match'),
  old_password: string().required('Old password is required'),
  phone: string()
    .required('Phone number is required')
    .matches(/^\d+$/, 'Phone number must contain only digits')
    .min(7, 'Phone number must be at least 7 digits')
    .max(15, 'Phone number cannot exceed 15 digits')
    .test('not-all-same', 'Invalid phone number', value => {
      if (!value) return false;
      // Reject if all digits are the same
      return !/^(.)\1+$/.test(value);
    }),

  // -----------previous validation--------------
  // dob: object({
  //   day: string()
  //     .required('Day is required')
  //     .test('day-valid', 'Enter valid day', value => {
  //       if (value == null) return false;
  //       if (!/^\d{1,2}$/.test(value)) return false;
  //       const d = parseInt(value, 10);
  //       return d >= 1 && d <= 31;
  //     }),
  //   month: string()
  //     .required('Month is required')
  //     .test('month-valid', 'Enter valid month', value => {
  //       if (value == null) return false;
  //       if (!/^\d{1,2}$/.test(value)) return false;
  //       const m = parseInt(value, 10);
  //       return m >= 1 && m <= 12;
  //     }),
  //   year: string()
  //     .required('Year is required')
  //     .matches(/^\d{4}$/, 'Enter valid year')
  //     .test('min-year', 'Year must be greater than or equal to 1947', (value) => {
  //     if (!value) return false;
  //     const yearNum = parseInt(value, 10);
  //     return yearNum >= 1947;
  // }),

  // -------------new validation code--------------
  dob: object({
    day: string()
      .nullable()
      .test('day-valid', 'Enter valid day', value => {
        if (!value) return true; // Allow empty
        if (!/^\d{1,2}$/.test(value)) return false;
        const d = parseInt(value, 10);
        return d >= 1 && d <= 31;
      }),

    month: string()
      .nullable()
      .test('month-valid', 'Enter valid month', value => {
        if (!value) return true; // Allow empty
        if (!/^\d{1,2}$/.test(value)) return false;
        const m = parseInt(value, 10);
        return m >= 1 && m <= 12;
      }),

    year: string()
      .nullable()
      .test('year-format', 'Enter valid year', value => {
        if (!value) return true; // Allow empty/null
        const yearStr = String(value); // Convert to string
        console.log('yearStr', yearStr)
        if (yearStr.length < 4) return true; // Allow partial input while typing
        return /^\d{4}$/.test(yearStr); // Validate 4-digit year
      })
    // .test('min-year', 'Year must be 1947 or later', value => {
    //   if (!value) return true; // Allow empty
    //   const yearNum = parseInt(value, 10);
    //   return yearNum >= 1947;
    // })
    // .test('max-year', 'Year cannot be in the future', value => {
    //   if (!value) return true; // Allow empty
    //   const yearNum = parseInt(value, 10);
    //   return yearNum <= new Date().getFullYear();
    // }),
  }).test('complete-date', 'Please enter a complete date of birth', (value) => {
    const { day, month, year } = value || {};
    const hasDay = !!day;
    const hasMonth = !!month;
    const hasYear = !!year;

    // Valid if all are empty
    if (!hasDay && !hasMonth && !hasYear) return true;

    // Valid if all are present
    if (hasDay && hasMonth && hasYear) return true;

    // Invalid if partially filled
    return false;
  }),

  social_security_no: string(),
  // .required('Social Security Number is required')
  // .matches(/^\d{9}$/, 'SSN must be exactly 9 digits'),

  role: string()
    .required('Role is required')
    .oneOf(['client', 'caregiver', 'agency'], 'Invalid role'),

  state: string().required('State is required'),

  city: string().required('City is required'),

  zipcode: number()
    .typeError('Zipcode must be a number')
    .required('Zipcode is required'),
  // .test(
  //   'len',
  //   'Zipcode must be 6 digits',
  //   val => typeof val === 'number' && val.toString().length === 6
  // ),

  lat: number().required('Latitude is required'),

  lon: number().required('Longitude is required'),

  street_address: string().required('Street address is required'),
  country: string(),
  language: string(),

  profile_picture_url: string(),
  gender: string().required('Gender is required'),
  user_description: string().required('Bio is required'),
  services: array().of(string()),
};
