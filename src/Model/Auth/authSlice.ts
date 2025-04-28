import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../../Adapter/Redux/Store/Store';
import { userDetailsTypes } from '../Types/AuthTypes';


// Define the initial state using that type
const initialState = {
  userdetails: {
    _id: '',
    full_name: '',
    phone: '',
    dob: '',
    location: null,
    image: null,
    createdAt: '',
    updatedAt: '',
  },
};

export const AuthSlice = createSlice({
  name: 'AuthSlice',
  initialState,
  reducers: {
    setUserDetails: (state, action: PayloadAction<userDetailsTypes>) => {
      state.userdetails = action.payload;
    },
  },
});

export const {setUserDetails} = AuthSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default AuthSlice.reducer;
