import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../../Adapter/Redux/Store/Store';
import {LanguageType, UserInfoType} from '../Types/types';

type AuthState = {
  LANGUAGE: LanguageType | null;
  SESSION_ID: string;
  user: UserInfoType | null;
};

const initialState: AuthState = {
  LANGUAGE: null,
  SESSION_ID: '',
  user: null,
};

export const AuthSlice = createSlice({
  name: 'AuthSlice',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<LanguageType>) => {
      state.LANGUAGE = action.payload;
    },
    setSessionId: (state, action: PayloadAction<string>) => {
      state.SESSION_ID = action.payload;
    },
    setUser: (state, action: PayloadAction<UserInfoType>) => {
      state.user = action.payload;
    },

    // added logout for logout api call
    logout: state => {
      state.LANGUAGE = null;
      state.SESSION_ID = '';
      state.user = null;
    },
  },
});

export const {setLanguage, setSessionId, setUser,logout} = AuthSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default AuthSlice.reducer;
