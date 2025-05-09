import {object} from 'yup';
import { Validations } from './Validations';
import { createAccountInformationTypes } from '../../Model/Types/AuthTypes';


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
    lat:Validations.lat,
    lon: Validations.lon,
    street_address: Validations.street_address,
    language: Validations.language,
  }),

};

export const initialFormValues  : {
  createAccountInitialValues: createAccountInformationTypes;
} = {
  createAccountInitialValues:  {
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    phone: "",
    dob: {
      day:null,
      month:null,
      year:null

    },
    social_security_no: "",
    role: "",
    state: "",
    city: "",
    zipcode: null,
    lat: null,
    lon: null,
    street_address: "",
    language: ""
  },
 
};
