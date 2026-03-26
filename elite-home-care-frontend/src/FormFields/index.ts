export const registerFields = [
  {
    name: 'first_name',
    type: 'text',
    placeholder: 'Enter first name',
    label: 'First Name',
    icon: 'user',
  },
  {
    name: 'last_name',
    type: 'text',
    placeholder: 'Enter last name',
    label: 'Last name',
    icon: 'user',
  },
  {
    name: 'dob',
    type: 'date',
    placeholder: 'MM-DD-YYYY',
    label: 'Date of Birth',
    icon: 'calendar',
    maxDateToday: true,
    useDatePicker: true,
    dateFormat: 'MM-dd-yyyy',
  },
  {
    name: 'email',
    type: 'email',
    placeholder: 'Enter email address',
    label: 'Email Address',
    icon: 'mail',
  },
  {
    name: 'password',
    type: 'password',
    placeholder: 'Password',
    label: 'Enter your password',
    icon: 'lock',
  },
  {
    name: 'phone',
    type: 'text',
    placeholder: 'Phone',
    label: 'Enter phone number',
    icon: 'phone',
  },
  {
    name: 'agency_name',
    type: 'text',
    placeholder: 'Enter agency name',
    label: 'Agency Name',
    icon: 'building',
  },
  {
    name: 'address',
    type: 'autocomplete',
    placeholder: 'Enter your address',
    label: 'Address',
    icon: 'mapMarker',
    storePlaceData: true,
  },
];

export const registerInitialValues = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  phone: '',
  dob: '',
  address: '',
  state: '',
  city: '',
  country: '',
  zipcode: 0,
  street_address: '',
  agency_name: '',
};

export const loginInitialValues = {
  email: '',
  password: '',
  rememberMe: false,
};

export const loginFields = [
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'Enter email address',
    icon: 'mail',
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
    icon: 'lock',
  },
];

export const forgotPasswordFields = [
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'Enter email address',
    icon: 'mail',
  },
];

export const forgotPasswordInitialValues = {
  email: '',
};

export const resetPasswordFields = [
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
    icon: 'lock',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: 'password',
    placeholder: 'Enter confirm password',
    icon: 'lock',
  },
];

export const resetPasswordInitialValues = {
  password: '',
  confirmPassword: '',
};
