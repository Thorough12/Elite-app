export interface createAccountInformationTypes {
  name: string;
  phoneNumber: string;
  dob: string;
}

export interface createAccountMutationType {
  full_name: string;
  phone: string;
  dob: string;
}

export interface createAccountResponseType {
  success: boolean;
  data: {
    phone: string;
    token: string;
  };
  message: string;
  timestamp: string;
}

export interface tokenTypes {
  access_token: string;
  refresh_token: string;
}

export interface userDetailsTypes {
  _id: string;
  full_name: string;
  phone: string;
  dob: string;
  location: null;
  image: null;
  createdAt: string;
  updatedAt: string;
}

export interface otpVerificationResponseTypes {
  success: boolean;
  data: {
    tokens: tokenTypes;
    user: userDetailsTypes;
  };
  message: string;
  timestamp: string;
}

export interface resendOtpVerificationResponseTypes {
  data: object;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface getProfileDetailsResponseTypes {
  data: userDetailsTypes;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface loginResponseTypes {
  data: {token: string; phone: string};
  message: string;
  success: boolean;
  timestamp: string;
}

export interface accessTokenGenerationResponseTypes {
  success: boolean;
  data: tokenTypes;
  message: string;
  timestamp: string;
}
