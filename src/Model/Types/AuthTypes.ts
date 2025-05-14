export interface createAccountInformationTypes {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
  dob: {
    day:number | null;
    month:number | null;
    year:number | null;
  };
  social_security_no: string;
  role: 'client' | 'caregiver' | 'agency' | ''; // restrict to valid role strings
  state: string;
  city: string;
  zipcode: number | null;
  lat: number | null;
  lon: number | null;
  street_address: string;
  language: string | undefined;
}

export interface verifyUserBody{
    session: string,
    otp: number
}

export interface SigninUserInformationTypes{
  email: string;
  password: string;
}
