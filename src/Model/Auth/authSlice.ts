import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../../Adapter/Redux/Store/Store';
import { LanguageType } from '../Types/types';


type AuthState = {
  LANGUAGE: LanguageType | null;
  SESSION_ID:string
};

const initialState: AuthState = {
  LANGUAGE: null,
  SESSION_ID:''
};

export const AuthSlice = createSlice({
  name: 'AuthSlice',
  initialState,
  reducers: {
   setLanguage:(state,action:PayloadAction<LanguageType>)=>{
    state.LANGUAGE = action.payload
   },
   setSessionId:(state,action:PayloadAction<string>)=>{
    state.SESSION_ID = action.payload
   },
  },
});

export const {setLanguage,setSessionId} = AuthSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default AuthSlice.reducer;
