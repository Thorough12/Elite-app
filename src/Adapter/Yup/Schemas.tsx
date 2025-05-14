import {object} from 'yup';
import {Validations} from './Validations';
import {
  createAccountInformationTypes,
  SigninUserInformationTypes,
} from '../../Model/Types/AuthTypes';
import {USER_TYPE} from '../../Utils/constants';
import {store} from '../Redux/Store/Store';
import {AuthSlice} from '../../Model/Auth/authSlice';
import {LanguageType} from '../../Model/Types/types';
import {getLanguage} from '../../Utils/utilsMethods';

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
  }),
  signInSchema: object().shape({
    email: Validations.email,
    password: Validations.password,
  }),
};

export const initialFormValues: {
  createAccountInitialValues: createAccountInformationTypes;
} = {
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
    language: getLanguage()?.value,
  },
};

export const signinInitialFormValues: {
  signinUserInitialValues: SigninUserInformationTypes;
} = {
  signinUserInitialValues: {
    email: '',
    password: '',
  },
};
