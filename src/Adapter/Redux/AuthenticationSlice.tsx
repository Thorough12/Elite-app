// import { createSlice } from '@reduxjs/toolkit';
// import type { PayloadAction } from '@reduxjs/toolkit';
// import { AsyncStorageController } from '../AsyncStorage/AsyncStorageController';
// import {
//   signUpDetailsType,
//   userDetailsDataResponseType,
//   userDetailsType,
// } from '../../Model/Types/AuthTypes';

// interface AuthenticationSlice {
//   isAuthenticated: boolean;
//   userDetails: userDetailsDataResponseType;
//   signUpDetails: signUpDetailsType;
//   sports: [];
// }

// const initialState: AuthenticationSlice = {
//   isAuthenticated: false,
//   userDetails: {
//     matches: [],
//     post: [],
//     matchCount: 0,
//     user: {
//       id: 0,
//       name: '',
//       userName: '',
//       email: '',
//       active: false,
//       dateOfBirth: '',
//       location: '',
//       latitude: '',
//       longitude: '',
//       sports: [],
//       verify: false,
//       otp: 0,
//       createdAt: '',
//       updatedAt: '',
//       about: '',
//       imageLink: '',
//       age: 0,
//     },

//     postCount: 0,
//   },
//   signUpDetails: {
//     name: '',
//     email: '',
//     password: '',
//   },
//   sports: [],
// };

// export const AuthenticationSlice = createSlice({
//   name: 'AuthenticationSlice',
//   initialState,
//   reducers: {
//     SET_USER_DETAILS: (state, action: PayloadAction<userDetailsType>) => {
//       state.userDetails = action.payload;
//       state.isAuthenticated = true;
//     },
//     SET_SIGNUP_DETAILS: (state, action: PayloadAction<signUpDetailsType>) => {
//       state.signUpDetails = action.payload;
//       state.isAuthenticated = true;
//     },
//     SET_SPORTS_DETAILS: (state, action: PayloadAction<[]>) => {
//       state.sports = action.payload;
//       state.isAuthenticated = true;
//     },
//     LOGOUT: state => {
//       state.isAuthenticated = false;
//       AsyncStorageController.CLEAR_ALL();
//       state.userDetails = {
//         matches: [],
//         post: [],
//         matchCount: 0,
//         user: {
//           id: 0,
//           name: '',
//           userName: '',
//           email: '',
//           active: false,
//           dateOfBirth: '',
//           location: '',
//           latitude: '',
//           longitude: '',
//           sports: [],
//           verify: false,
//           otp: 0,
//           createdAt: '',
//           updatedAt: '',
//           about: '',
//           imageLink: '',
//           age: 0,
//         },
//         postCount: 0,
//       };
//     },
//   },
// });

// export const {
//   SET_USER_DETAILS,
//   LOGOUT,
//   SET_SIGNUP_DETAILS,
//   SET_SPORTS_DETAILS,
// } = AuthenticationSlice.actions;

// export default AuthenticationSlice.reducer;
