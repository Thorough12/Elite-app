import { CommonActions, useNavigation } from '@react-navigation/native';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../AsyncStorage/AsyncStorageController';
import { axiosInstance } from './axiosInstance';
import { Screens } from '../Navigation/screenTypes';
import { apiServices } from './axiosService';
import { errorTypes } from '../../Types/types';
import { ErrorMethods } from '../../Utils/ErrorHandler';
import { ToastMessage } from '../Alert/ToastMessage';
import { END_POINTS } from '../../Utils/constants';
import { SetTokenType } from '../../Types/AuthTypes';
import { useAppDispatch } from '../Redux/Store/useAppDispatch';
import { logoutAuth, setRefreshToken, setToken, setShowAccountDelete } from '../../Model/Auth/authSlice';
import { logoutDashboard } from '../../Model/Client/dashboardSlice';
import { logoutAppointment } from '../../Model/Appointment/appointmentSlice';
import { setTokenLocalStorage } from '../../Utils/utilsMethods';
import { JSX } from 'react';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

// Global variables to handle token refresh state
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

export const Interceptor = ({ children }: Props) => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  // Function to handle logout
  const handleLogout = async (message: string = 'Session Expired') => {
    await AsyncStorageController.CLEAR_ALL();
    dispatch(logoutAuth());
    dispatch(logoutDashboard());
    dispatch(logoutAppointment());

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Screens.Splash }],
      }),
    );
    ToastMessage.TOAST_SHORT_BOTTOM(message);
  };

  // Function to refresh token
  const refreshToken = async (refreshTokenValue: string): Promise<string> => {
    try {
      const response = await apiServices.postCall(END_POINTS.REFRESH_TOKEN, {
        refresh_token: refreshTokenValue,
      });

      const newAccessToken = response?.data?.access_token;
      const newRefreshToken = response?.data?.refresh_token;

      // Update tokens in storage and Redux
      setTokenLocalStorage({
        refresh_token: newRefreshToken,
        access_token: newAccessToken,
      });

      dispatch(setToken(newAccessToken));
      dispatch(setRefreshToken(newRefreshToken));

      return newAccessToken;
    } catch (error) {
      throw error;
    }
  };

  axiosInstance.interceptors.request.use(
    async config => {
      const storeToken: SetTokenType | undefined =
        await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

      if (storeToken) {
        config.headers.Authorization = `Bearer ${storeToken?.access_token}`;
      }
      return config;
    },
    error => {
      return Promise.reject(error);
    },
  );

  axiosInstance.interceptors.response.use(
    response => {
      return response;
    },
    async error => {
      console.log('error from interceptor................', error);
      const originalConfig = error?.config;
      const { status } = error?.response || {};

      // Handle 403 - Forbidden (immediate logout)
      if (status === 403) {
        await handleLogout('Session Expired');
        return Promise.reject(error);
      }

      if (status === 409) {
        dispatch(setShowAccountDelete(true));
        return Promise.reject(error);
      }

      // Handle 401 - Unauthorized (token refresh)
      if (status === 401 && !originalConfig?._retry) {
        if (isRefreshing) {
          // If refresh is already in progress, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(token => {
            originalConfig.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalConfig);
          }).catch(err => {
            return Promise.reject(err);
          });
        }

        originalConfig._retry = true;
        isRefreshing = true;

        try {
          const storeToken: SetTokenType | undefined =
            await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

          if (storeToken?.refresh_token) {
            const newAccessToken = await refreshToken(storeToken?.refresh_token);

            // Process queued requests with new token
            processQueue(null, newAccessToken);

            // Retry original request with new token
            originalConfig.headers.Authorization = `Bearer ${newAccessToken}`;
            return axiosInstance(originalConfig);
          } else {
            // No refresh token available
            processQueue(new Error('No refresh token'), null);
            await handleLogout('Session Expired');
            return Promise.reject(error);
          }
        } catch (refreshError) {
          // Refresh token failed
          processQueue(refreshError, null);
          await handleLogout('Session Expired');
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    },
  );

  return children;
};