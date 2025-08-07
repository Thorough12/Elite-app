// import {CommonActions, useNavigation} from '@react-navigation/native';
// import {
//   AsyncStorageController,
//   PersistanceStorageKey,
// } from '../AsyncStorage/AsyncStorageController';
// import {axiosInstance} from './axiosInstance';
// import {Screens} from '../Navigation/screenTypes';

// import {useMutation} from '@tanstack/react-query';
// import {ApiQueryKeys} from '../TanstackQuery/ApiQueryKeys';
// import {apiServices} from './axiosService';
// import {errorTypes} from '../../Types/types';
// import {ErrorMethods} from '../../Utils/ErrorHandler';
// import {ToastMessage} from '../Alert/ToastMessage';
// import { END_POINTS } from '../../Utils/constants';
// import { SetTokenType } from '../../Types/AuthTypes';
// // import { UNAUTHORIZED_USER } from '../../Utils/constants';

// type Props = {
//   children: string | JSX.Element | JSX.Element[];
// };

// export const Interceptor = ({children}: Props) => {
//   const navigation = useNavigation();
//   //login api call
//   const {mutate, data} = useMutation({
//     mutationKey: [ApiQueryKeys.accessTokenGeneration],
//     mutationFn: async (body: {
//       refreshToken: string;
//     }): Promise<any> => {
//       return await apiServices.postCall(END_POINTS.REFRESH_TOKEN, body);
//     },
//     onSuccess: async (data: any) => {
//       await AsyncStorageController.SET_DATA(
//         PersistanceStorageKey.TOKEN,
//         data.data,
//       );
//     },
//     onError: (error: errorTypes) => {
//       ErrorMethods.errorHandler(error);
//       navigation.dispatch(
//         CommonActions.reset({
//           index: 1,
//           routes: [{name: Screens.Splash}], // need to change to login screen
//         }),
//       );
//       ToastMessage.TOAST_SHORT_BOTTOM('Session Expired');
//     },
//   });

//   axiosInstance.interceptors.request.use(
//     async config => {
//       const storeToken: SetTokenType | undefined =
//         await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

//       if (storeToken) {
//         config.headers.Authorization = `Bearer ${storeToken.access_token}`;
//       }
//       return config;
//     },
//     error => {
//       return Promise.reject(error);
//     },
//   );

//   axiosInstance.interceptors.response.use(
//     response => {
//       return response;
//     },
//     async error => {
//       const originalConfig = error.config;
//       if (
//         error.response &&
//         error.response.status === 401 &&
//         !originalConfig._retry
//       ) {
//         console.log('error.response', error.response);
//         const storeToken: SetTokenType | undefined =
//           await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

//         if (storeToken) {
//           mutate({refreshToken: storeToken?.refresh_token});
//           if (data) {
//             originalConfig.headers.Authorization = `Bearer ${data.data.access_token}`;
//           }
//         }

//         return axiosInstance(originalConfig);
//       }
//       return Promise.reject(error);
//     },
//   );

//   return children;
// };

// ----------------------------------------------------------------------------------

import {CommonActions, useNavigation} from '@react-navigation/native';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../AsyncStorage/AsyncStorageController';
import {axiosInstance} from './axiosInstance';
import {Screens} from '../Navigation/screenTypes';
import {apiServices} from './axiosService';
import {ToastMessage} from '../Alert/ToastMessage';
import {colorLog} from '../../Utils/colorLog';
import i18next from 'i18next';
import {SetTokenType} from '../../Types/AuthTypes';
import {END_POINTS} from '../../Utils/constants';
import { useAppDispatch } from '../Redux/Store/useAppDispatch';
import { setToken } from '../../Model/Auth/authSlice';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

export const Interceptor = ({children}: Props) => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  axiosInstance.interceptors.request.use(
    async config => {
      const storeToken: SetTokenType | undefined =
        await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

      const checkLanguage = i18next.language;

      colorLog.red(checkLanguage);

      if (storeToken) {
        config.headers.Authorization = `Bearer ${storeToken.access_token}`;
      }
      config.headers['Accept-Language'] = checkLanguage;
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
      const originalConfig = error.config;

      // Handle 403 error by immediately logging out the user
      if (error.response && error.response.status === 403) {
        navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{name: Screens.SignIn}],
          }),
        );
        await AsyncStorageController.CLEAR_ALL();
        dispatch(setToken(null));
        ToastMessage.TOAST_SHORT_BOTTOM('Session Expired');
        return Promise.reject(error);
      }

      // Handle 401 error by attempting to refresh the token
      if (
        error.response &&
        error.response.status === 401 &&
        !originalConfig._retry
      ) {
        originalConfig._retry = true;

        try {
          const storeToken: SetTokenType | undefined =
            await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

          if (storeToken?.refresh_token) {
            const response = await apiServices.postCall(END_POINTS.REFRESH_TOKEN, {
              refreshToken: storeToken.refresh_token,
            });

            originalConfig.headers.Authorization = `Bearer ${response.data.access_token}`;
            await AsyncStorageController.SET_DATA(
              PersistanceStorageKey.TOKEN,
              response.data,
            );

            // Resend the original failed request
            return axiosInstance(originalConfig);
          }
        } catch (refreshError) {
          // If refresh token fails, log out the user
          await AsyncStorageController.CLEAR_ALL();
          dispatch(setToken(null));
          navigation.dispatch(
            CommonActions.reset({
              index: 1,
              routes: [{name: Screens.SignIn}],
            }),
          );
          ToastMessage.TOAST_SHORT_BOTTOM('Session Expired');
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    },
  );

  return children;
};
