import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AuthStateType, SessionId, UserType } from '../../Types/AuthTypes';
import { Certificate } from '../../Types/CaregiverType';
import { LanguageType } from '../../Types/types';
import { string } from 'yup';



const initialState: AuthStateType = {
  LANGUAGE: {
    language: '',
    value: ''
  },
  SESSION_ID: {
    session: '',
  },
  USER: {} as UserType,
  TOKEN: '',
  REF_TOKEN: '',
  CERTIFICATES: [] as Certificate[],
  FCM_TOKEN: '',
  isShowAccountDelete: false
};

export const AuthSlice = createSlice({
  name: 'AuthSlice',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<LanguageType>) => {
      state.LANGUAGE = action.payload;
    },
    setSessionId: (state, action: PayloadAction<SessionId>) => {
      state.SESSION_ID = action.payload;
    },
    setUser: (state, action: PayloadAction<UserType>) => {
      state.USER = action.payload;
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.TOKEN = action.payload;
    },
    setRefreshToken: (state, action: PayloadAction<string>) => {
      state.REF_TOKEN = action.payload;
    },
    setCertificates: (state, action: PayloadAction<Certificate[]>) => {
      state.CERTIFICATES = action.payload;
    },
    setFCMToken: (state, action: PayloadAction<string>) => {
      state.FCM_TOKEN = action.payload;
    },
    updateUserDetails: (state, action: PayloadAction<any>) => {
      state.USER = { ...state.USER, ...action.payload };
    },

    // added logout for logout api call
    logoutAuth: state => {
      Object.assign(state, initialState);
    },
    setShowAccountDelete: (state, action: PayloadAction<boolean>) => {
      state.isShowAccountDelete = action.payload;
    },
  },
});

export const {
  setLanguage,
  setSessionId,
  setUser,
  setToken,
  setRefreshToken,
  logoutAuth,
  setCertificates,
  setFCMToken,
  updateUserDetails,
  setShowAccountDelete
} = AuthSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default AuthSlice.reducer;
