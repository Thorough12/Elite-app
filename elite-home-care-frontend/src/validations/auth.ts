import * as Yup from 'yup';

export const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),

  password: Yup.string()
    .required('Password is required')
    .min(8, 'Must be at least 8 characters long')
    .matches(/[a-z]/, 'Must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/\d/, 'Must contain at least one number')
    .matches(
      /[@$!%*?&#+=^(){}[\]|<>~'"]/,
      'Must contain at least one special character'
    )
    .matches(/^\S*$/, 'No spaces allowed'),

  rememberMe: Yup.boolean().optional(),
});

export const registrationSchema = Yup.object().shape({
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .required('Password is required')
    .min(8, 'Must be at least 8 characters long')
    .matches(/[a-z]/, 'Must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/\d/, 'Must contain at least one number')
    .matches(
      /[@$!%*?&#+=^(){}[\]|<>~]/,
      'Must contain at least one special character'
    )
    .matches(/^\S*$/, 'No spaces allowed'),
  phone: Yup.string()
    .required('Phone number is required')
    .matches(/^[+]?[1-9][\d]{0,14}$/, 'Invalid phone number (up to 15 digits)'),
  dob: Yup.date()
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
  address: Yup.string().required('Address is required'),
  agency_name: Yup.string().required('Agency name is required'),
});

export const forgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
});

export const resetPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .required('Password is required')
    .min(8, 'Must be at least 8 characters long')
    .matches(/[a-z]/, 'Must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/\d/, 'Must contain at least one number')
    .matches(
      /[@$!%*?&#+=^(){}[\]|<>~]/,
      'Must contain at least one special character'
    )
    .matches(/^\S*$/, 'No spaces allowed'),
  confirmPassword: Yup.string()
    .required('Confirm password is required')
    .oneOf([Yup.ref('password')], 'Passwords must match'),
});
