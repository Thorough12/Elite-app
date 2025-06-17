import {CommonActions, useNavigation} from '@react-navigation/native';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../AsyncStorage/AsyncStorageController';
import {axiosInstance} from './axiosInstance';
import {Screens} from '../Navigation/screenTypes';

import {useMutation} from '@tanstack/react-query';
import {ApiQueryKeys} from '../TanstackQuery/ApiQueryKeys';
import {apiServices} from './axiosService';
import {errorTypes} from '../../Model/Types/types';
import {ErrorMethods} from '../../Utils/ErrorHandler';
import {ToastMessage} from '../Alert/ToastMessage';
import { END_POINTS } from '../../Utils/constants';
import { SetTokenType } from '../../Model/Types/AuthTypes';
// import { UNAUTHORIZED_USER } from '../../Utils/constants';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

export const Interceptor = ({children}: Props) => {
  const navigation = useNavigation();
  //login api call
  const {mutate, data} = useMutation({
    mutationKey: [ApiQueryKeys.accessTokenGeneration],
    mutationFn: async (body: {
      refreshToken: string;
    }): Promise<any> => {
      return await apiServices.postCall(END_POINTS.REFRESH_TOKEN, body);
    },
    onSuccess: async (data: any) => {
      await AsyncStorageController.SET_DATA(
        PersistanceStorageKey.TOKEN,
        data.data,
      );
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
      navigation.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [{name: Screens.Splash}], // need to change to login screen
        }),
      );
      ToastMessage.TOAST_SHORT_BOTTOM('Session Expired');
    },
  });

  axiosInstance.interceptors.request.use(
    async config => {
      const storeToken: SetTokenType | undefined =
        await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

      if (storeToken) {
        config.headers.Authorization = `Bearer ${storeToken.access_token}`;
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
      const originalConfig = error.config;
      if (
        error.response &&
        error.response.status === 401 &&
        !originalConfig._retry
      ) {
        console.log('error.response', error.response);
        const storeToken: SetTokenType | undefined =
          await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

        if (storeToken) {
          mutate({refreshToken: storeToken?.refresh_token});
          if (data) {
            originalConfig.headers.Authorization = `Bearer ${data.data.access_token}`;
          }
        }

        return axiosInstance(originalConfig);
      }
      return Promise.reject(error);
    },
  );

  return children;
};
