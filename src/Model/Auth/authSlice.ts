import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../../Adapter/Redux/Store/Store';
import {LanguageType} from '../Types/types';
import {AuthStateType, SessionId, UserType} from '../../Types/AuthTypes';



const initialState: AuthStateType = {
  LANGUAGE: {
    language:'',
    value:''
  },
  SESSION_ID: {
    session: '',
  },
  USER: {} as UserType,
  TOKEN: '',
  REF_TOKEN: '',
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

    // added logout for logout api call
    logout: state => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setLanguage,
  setSessionId,
  setUser,
  setToken,
  setRefreshToken,
  logout,
} = AuthSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default AuthSlice.reducer;
