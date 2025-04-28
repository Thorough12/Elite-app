import {combineReducers, configureStore, Reducer} from '@reduxjs/toolkit';
import themeReducer from '../../../Model/Theme/themeSlice';
import logger from 'redux-logger';
import drawer from '../../../Model/Drawer/DrawerSlice';
import {AuthSlice} from '../../../Model/Auth/authSlice';
import { OnboardingSlice } from '../../../Model/Onboarding/OnBoardingSlice';


const appReducer: any = combineReducers({
  theme: themeReducer,
  drawer,
  // UserSlice,
  AuthSlice,
  OnboardingSlice,
});

const rootReducer: Reducer | any = (state: RootState, action: any) => {
  if (action.type === 'resetRedux/resetReduxState') {
    state = {} as RootState;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(logger),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof appReducer>;

// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
