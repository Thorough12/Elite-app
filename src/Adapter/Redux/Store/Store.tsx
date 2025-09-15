import {combineReducers, configureStore, Reducer} from '@reduxjs/toolkit';
import themeReducer from '../../../Model/Theme/themeSlice';
import logger from 'redux-logger';
import AuthSlice from '../../../Model/Auth/authSlice';
import AppointmentSlice from '../../../Model/Appointment/appointmentSlice';
import TrainingSlice from '../../../Model/TrainingModule/trainingSlice';
import DashboardSlice from '../../../Model/Client/dashboardSlice';
import MasterDataSlice from '../../../Model/MasterData/MasterDataSlice';
import NotificationSlice from '../../../Model/Notification/notificationSlice';
import UtilitySlice from '../../../Model/Utility/UtilitySlice';
import  EmergencySlice from '../../../Model/Client/emergencySlice';

const appReducer: any = combineReducers({
  theme: themeReducer,
  AuthSlice,
  AppointmentSlice,
  TrainingSlice,
  DashboardSlice,
  MasterDataSlice,
  NotificationSlice,
  UtilitySlice,
  EmergencySlice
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
