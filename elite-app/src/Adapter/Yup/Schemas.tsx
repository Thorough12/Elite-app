import { object } from 'yup';
import { Validations } from './Validations';
import {
  ChangePasswordTypes,
  createAccountInformationTypes,
  ForgotPasswordtypes,
  registerAccountInformationTypes,
  ResetPasswordTypes,
  SigninUserInformationTypes,
} from '../../Types/AuthTypes';
import { getLanguage } from '../../Utils/utilsMethods';

export const Schemas = {
  createAccountSchema: object().shape({
    first_name: Validations.first_name,
    last_name: Validations.last_name,
    email: Validations.email,
    password: Validations.password,
    phone: Validations.phone,
    dob: Validations.dob,
    social_security_no: Validations.social_security_no,
    role: Validations.role,
    state: Validations.state,
    city: Validations.city,
    zipcode: Validations.zipcode,
    lat: Validations.lat,
    lon: Validations.lon,
    street_address: Validations.street_address,
    language: Validations.language,
    country: Validations.country,
    user_description: Validations.user_description,
    services: Validations.services
  }),

  registerAccountSchema: object().shape({
    first_name: Validations.first_name,
    last_name: Validations.last_name,
    email: Validations.email,
    phone: Validations.phone,
    dob: Validations.dob,
    social_security_no: Validations.social_security_no,
    role: Validations.role,
    state: Validations.state,
    city: Validations.city,
    zipcode: Validations.zipcode,
    lat: Validations.lat,
    lon: Validations.lon,
    street_address: Validations.street_address,
    language: Validations.language,
    country: Validations.country,
    user_description: Validations.user_description,
    services: Validations.services
  }),
  signInSchema: object().shape({
    email: Validations.email,
    password: Validations.password,
  }),
  forgotPasswordSchema: object().shape({
    email: Validations.email,
  }),
  resetPasswordSchema: object().shape({
    new_password: Validations.new_password,
    confirm_password: Validations.confirm_password,
  }),
  changePasswordSchema: object().shape({
    old_password: Validations.old_password,
    new_password: Validations.new_password,
    confirm_password: Validations.confirm_password,
  }),

  editUserSchema: object().shape({
    first_name: Validations.first_name,
    last_name: Validations.last_name,
    email: Validations.email,
    phone: Validations.phone,
    gender: Validations.gender,
    dob: Validations.dob,
    state: Validations.state,
    city: Validations.city,
    zipcode: Validations.zipcode,
    lat: Validations.lat,
    lon: Validations.lon,
    street_address: Validations.street_address,
    profile_picture_url: Validations.profile_picture_url,
    country: Validations.country,
    user_description: Validations.user_description,
    services: Validations.services,
    emergency_contact_name: Validations.emergency_contact_name,
    emergency_contact_number: Validations.emergency_contact_number
  }),
};

export const initialFormValues = {
  createAccountInitialValues: {
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    phone: '',
    dob: {
      day: null,
      month: null,
      year: null,
    },
    social_security_no: '',
    role: 'client',
    state: '',
    city: '',
    zipcode: null,
    lat: null,
    lon: null,
    street_address: '',
    country: '',
    language: getLanguage()?.value,
    user_description: '',
    services: []
  } as createAccountInformationTypes,

  registerAccountInitialValues: {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    dob: {
      day: null,
      month: null,
      year: null,
    },
    social_security_no: '',
    role: 'client',
    state: '',
    city: '',
    zipcode: null,
    lat: null,
    lon: null,
    street_address: '',
    country: '',
    language: getLanguage()?.value === '' ? 'en' : getLanguage()?.value,
    user_description: '',
    services: [],
    apple_user_id: ''
  } as registerAccountInformationTypes,

  signinInitialFormValues: {
    email: '',
    password: '',
  } as SigninUserInformationTypes,

  forgotPasswordInitialValues: {
    email: '',
  } as ForgotPasswordtypes,

  resetPasswordInitialValues: {
    new_password: '',
    confirm_password: '',
  } as ResetPasswordTypes,

  changePasswordInitialValues: {
    old_password: '',
    new_password: '',
    confirm_password: '',
  } as ChangePasswordTypes,
};
